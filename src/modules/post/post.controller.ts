import { NextFunction, Request, Response } from "express"
import { postService } from "./post.service"
import { PostStatus } from "../../../generated/prisma/enums"
import paginationHelper from "../../helperFunctions/paginationshelper"
import { UserRole } from "../../middlewares/auth"

const createPost = async (req: Request, res: Response, next: NextFunction) => {

    try {
        const user = req.user

        if (!user) {
            return res.status(400).json({
                status: false,
                message: "Unauthorized"
            })
        }

        const result = await postService.createPost(req.body, user.id)

        res.status(201).json({
            status: 'Created',
            data: result
        })

    } catch (error: any) {
        next(error)
    }
}

const getAllPost = async (req: Request, res: Response) => {

    try {

        const { search } = req.query;
        const searchString = typeof search === "string" ? search : undefined;

        const tags = req.query.tags ? (req.query.tags as string).split(",") : [];

        const isFeatured = req.query.isFeatured
            ? req.query.isFeatured === 'true'
                ? true : req.query.isFeatured === 'false'
                    ? false
                    : undefined
            : undefined;


        const status = req.query.status as PostStatus | undefined

        const authorId = req.query.authorId as string | undefined

        // helperFunction called
        const { page, limit, skip, sortBy, sortOrder } = paginationHelper(req.query);


        const result = await postService.getAllPost({ search: searchString, tags, isFeatured, status, authorId, page, limit, skip, sortBy, sortOrder });

        res.status(200).json({
            status: true,
            message: "All Post Retrieved Successfully",
            Posts: result
        })

    } catch (error: any) {
        res.status(400).json({
            status: false,
            message: error.message
        })
    }
}

const getPostById = async (req: Request<{postId: string}>, res: Response) => {

    try {

        const { postId } = req.params;
        

        if (!postId) {
            throw new Error('Post Id is Required')
        }

        const result = await postService.getPostById(postId)

        res.status(200).json({
            status: true,
            message: "Post Retrieved Successfully",
            data: result
        })

    } catch (err) {
        const message = err instanceof Error ? err.message : "Something Went Wrong"

        res.status(500).json({
            status: false,
            message
        });
    }
}


const getSpecificAllPosts = async (req: Request, res: Response) => {

    try {

        const user = req.user;
        
        console.log(user);
        if (!user) {
            throw new Error('Invalid Authorization! Please Authorized First')
        }

        const result = await postService.getSpecificAllPosts(user.id)

        res.status(200).json({
            status: true,
            message: "Post Retrieved Successfully",
            data: result
        })

    } catch (err) {
        console.log(err);
        const message = err instanceof Error ? err.message : "Something Went Wrong"

        res.status(500).json({
            status: false,
            message,
            message2: err
        });
    }
}


const updatePost = async (req: Request<{postId: string}>, res: Response, next: NextFunction) => {

    try {

        const { postId } = req.params;
        const isAdmin = req.user?.role === UserRole.ADMIN
        const user = req.user;
        console.log(user?.id);
        if(!user){
            throw new Error("You are not authorized")
        }
        

        if (!postId) {
            throw new Error('Post Id is Required')
        }

        const result = await postService.updatePost(postId , req.body, user.id, isAdmin)

        res.status(200).json({
            status: true,
            message: "Post Update Successfully",
            data: result
        })

    } catch (err) {
        next(err)
    }
}


const deletePost = async (req: Request<{postId: string}>, res: Response) => {

    try {

        const { postId } = req.params;
        const isAdmin = req.user?.role === UserRole.ADMIN
        const user = req.user;
        console.log(user);
        if(!user){
            throw new Error("You are not authorized")
        }
        

        if (!postId) {
            throw new Error('Post Id is Required')
        }

        const result = await postService.deletePost(postId , user.id, isAdmin)

        res.status(200).json({
            status: true,
            message: "Post deleted Successfully",
            data: result
        })

    } catch (err) {
        const message = err instanceof Error ? err.message : "Post deletion failed"

        res.status(500).json({
            status: false,
            message
        });
    }
}


const getStats = async (req: Request, res: Response) => {

    try {
 
        const result = await postService.getStats()

        res.status(200).json({
            status: true,
            message: "Stats fetched Successfully",
            data: result
        })

    } catch (err) {
        const message = err instanceof Error ? err.message : "Stats fetch failed"

        res.status(500).json({
            status: false,
            message
        });
    }
}

export const postController = {
    createPost,
    getAllPost,
    getPostById,
    getSpecificAllPosts,
    updatePost,
    deletePost,
    getStats
}