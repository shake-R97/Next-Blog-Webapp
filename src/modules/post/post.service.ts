import { totalmem } from "node:os";
import { CommentStatus, Post, PostStatus } from "../../../generated/prisma/client";
import { PostWhereInput } from "../../../generated/prisma/models";
import { prisma } from "../../lib/prisma";

const createPost = async (data: Omit<Post, 'id' | 'createdAt' | 'updatedAt' | 'authorId'>, userId: string) => {

    const result = await prisma.post.create({
        data: {
            ...data,
            authorId: userId
        }
    })

    return result;
}


const getAllPost = async ({ search, tags, isFeatured, status, authorId, page, limit, skip, sortBy, sortOrder }:
    {
        search: string | undefined,
        tags: string[] | [],
        isFeatured: boolean | undefined,
        status: PostStatus | undefined,
        authorId: string | undefined,
        page: number,
        limit: number,
        skip: number,
        sortBy: string,
        sortOrder: string
    }) => {

    const andConditions: PostWhereInput[] = [];

    if (search) {
        andConditions.push({
            OR: [
                {
                    title: {
                        contains: search as string,
                        mode: "insensitive"
                    }
                },
                {
                    content: {
                        contains: search as string,
                        mode: "insensitive"
                    }
                },
                {
                    tags: {
                        has: search as string
                    }
                }
            ],
        },
        )
    }

    if (tags.length > 0) {
        andConditions.push({

            tags: {
                hasEvery: tags as string[]
            }
        })
    }

    if (typeof isFeatured === 'boolean') {
        andConditions.push({
            isFeatured
        })
    }

    if (status) {
        andConditions.push({
            status
        })
    }

    if (authorId) {
        andConditions.push({
            authorId
        })
    }

    const result = await prisma.post.findMany({

        take: limit,
        skip,

        where: {
            AND: andConditions
        },
        orderBy:
        {
            [sortBy]: sortOrder
        },
        include: {
            _count: {
                select: { comments: true }
            }
        }

    });

    const total = await prisma.post.count({

        where: {
            AND: andConditions
        }
    })

    return {
        data: result,
        pagination: {
            total,
            page,
            limit,
            totalPage: Math.ceil(total / limit)
        }
    }
}


const getPostById = async (postId: string) => {

    return await prisma.$transaction(async (client) => {

        await client.post.update({
            where: {
                id: postId
            },
            data: {
                views: {
                    increment: 1
                }
            }
        })

        const result = await client.post.findUnique({

            where: {
                id: postId
            },
            include: {
                comments: {
                    where: {
                        parentId: null,
                        status: CommentStatus.APPROVED
                    },
                    orderBy: {
                        createdAt: "desc"
                    },
                    include: {
                        replies: {
                            where: {
                                status: CommentStatus.APPROVED
                            },
                            orderBy: { createdAt: "asc" },
                            include: {
                                replies: {
                                    where: {
                                        status: CommentStatus.APPROVED
                                    }
                                }
                            }
                        },

                    },

                },
                _count: {
                    select: {
                        comments: true
                    }
                }
            }

        })

        return result

    })

}

const getSpecificAllPosts = async (authorId: string) => {

    const result = await prisma.post.findMany({
        where: {
            authorId
        },
        orderBy: {
            createdAt: 'desc'
        },
        include: {
            _count: {
                select: {
                    comments: true
                }
            },
            comments: {
                where: {
                    status: CommentStatus.APPROVED
                },
                take: 4
            }
        }
    })

    const totalPost = await prisma.post.aggregate({
        _count: {
            id: true
        },
        where: {
            authorId
        }
    })

    return { result, totalPost };
}

const updatePost = async (postId: string, data: Partial<Post>, authorId: string, isAdmin: boolean) => {

    const postData = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        },
        select: {
            id: true,
            authorId: true
        }
    })

    if (!isAdmin && (postData.authorId !== authorId)) {
        throw new Error("Invalid Credentials!!")
    }

    const cleanUpData = isAdmin ? data : (({ isFeatured, views, ...rest }) => rest)(data)

    return await prisma.post.update({
        where: {
            id: postData.id
        },
        data: cleanUpData
    })
}

const deletePost = async (postId: string, authorId: string, isAdmin: boolean) => {

    const findData = await prisma.post.findUniqueOrThrow({
        where: {
            id: postId
        },
        select: {
            id: true,
            authorId: true
        }
    })

    if (!isAdmin && (authorId !== findData.authorId)) {
        throw new Error("Invalid Credentials")
    }

    return await prisma.post.delete({
        where: {
            id: findData.id
        }
    })
}

const getStats = async () => {
    return await prisma.$transaction(async (tx) => {
        const [totalPost, publishedPost, archivedPost, draftPost, totalComment, approvedComment, rejectedComment, totalUser, adminCount, userCount, totalAllViews] = await Promise.all([

            await tx.post.count(),
            await tx.post.count({ where: { status: PostStatus.PUBLISHED } }),
            await tx.post.count({ where: { status: PostStatus.ARCHIVED } }),
            await tx.post.count({ where: { status: PostStatus.DRAFT } }),
            await tx.comment.count(),
            await tx.comment.count({ where: {status: CommentStatus.APPROVED}}),
            await tx.comment.count({ where: {status: CommentStatus.REJECT}}),
            await tx.user.count(),
            await tx.user.count({ where: {role: "ADMIN"}}),
            await tx.user.count({ where: {role: "USER"}}),
            await tx.post.aggregate({ _sum: {views: true}})


        ])

        return {
            totalPost,
            publishedPost,
            archivedPost,
            draftPost,
            totalComment,
            approvedComment,
            rejectedComment,
            totalUser,
            adminCount,
            userCount,
            totalAllViews : totalAllViews._sum.views
        }
    })
}

export const postService = {
    createPost,
    getAllPost,
    getPostById,
    getSpecificAllPosts,
    updatePost,
    deletePost,
    getStats
}