import { CommentStatus } from "../../../generated/prisma/enums"
import { prisma } from "../../lib/prisma"

const createComment = async(payload:{
    content: string,
    postId: string,
    authorId: string,
    parentId?: string
})=> {

    await prisma.post.findUniqueOrThrow({
        where:{
            id: payload.postId
        }
    })

    if(payload.parentId){
         await prisma.comment.findUniqueOrThrow({
            where:{
                id: payload.parentId
            }
        })
    }


     return  await prisma.comment.create({
        data: payload
       })
}

const getCommentById = async(id: string)=> {

    return await prisma.comment.findUnique({
        where:{
            id
        },
        include: {
            post: {
                select:{
                    id: true,
                    title: true,
                    views: true
                }
            }
        }
    })
}

const getCommentByAuthorId = async(id: string)=> {

    return await prisma.comment.findMany({
        where: {
            authorId: id
        },
        orderBy:{createdAt: "desc"},
        include: {
            post: {
                select: {
                    title: true,
                    authorId: true,
                    views: true
                }
            }
        }
    })
}

const deleteComment = async(userId: string , id: string)=> {

    const commentData = await prisma.comment.findFirst({
        where:{
            id,
            authorId: userId
        },
        select:{
            id: true
        }
    })

    if(!commentData){
        throw new Error("Wrong User Or Credentials")
    }

    return await prisma.comment.delete({
        where: {
            id: commentData.id
        }
    })
}

const updateComment = async(commentId: string, data: {content?: string , status?: CommentStatus}, authorId: string )=> {
    
    const findComment = await prisma.comment.findUnique({
        where: {
            id: commentId,
            authorId
        }, select:{
            id : true
        }
    })

    if(!findComment){
        throw new Error("Invalid, Please! Check Credentials Again")
    }

    return await prisma.comment.update({
        where:{
            id: findComment.id
        },
        data
    })

}


const moderateComment = async(id: string, data:{status: CommentStatus})=> {

    const findComment = await prisma.comment.findUniqueOrThrow({
        where: {
            id
        }, select:{
            id: true,
            status: true
        }
    })

    if(findComment.status === data.status){
        throw new Error(`Your Status: (${data.status}) is already Upto date!`)
    }

    return await prisma.comment.update({
        where: {
            id: findComment.id
        },
        data
    })

}


export const commentService = {
    createComment,
    getCommentById,
    getCommentByAuthorId,
    deleteComment,
    updateComment,
    moderateComment
}