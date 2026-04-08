import { Request, Response } from "express";
import { fstat } from "node:fs";
import { commentService } from "./comment.service";

const createComment = async(req: Request, res: Response)=> {

    try {
        const user = req.user;
         req.body.authorId = user?.id
        
        const result = await commentService.createComment(req.body);

        res.status(201).json({
            status: true,
            message: "comment created",
            data: result
        })

    } catch (error) {
        const message = error instanceof Error ? error.message : "Comment Creation Failed";
        res.status(500).json({
            status:false,
            message: message,
            message2: error
        })        
    }
}


const getCommentById = async(req: Request, res: Response)=> {

    try {
        const {commentId} = req.params;

        if(!commentId || commentId === undefined){
            throw new Error("Comment Id is Required")
        }
        
        const result = await commentService.getCommentById(commentId as string);

        res.status(201).json({
            status: true,
            message: "Comment retrieved successfully",
            data: result
        })

    } catch (error) {
        const message = error instanceof Error ? error.message : "Comment Retrieved Failed";
        res.status(500).json({
            status:false,
            message: message,
            message2: error
        })        
    }
}


const getCommentByAuthorId = async(req: Request, res: Response)=> {

    try {
        const {authorId} = req.params;

        if(!authorId || authorId === undefined){
            throw new Error("Author Id is Required")
        }
        
        const result = await commentService.getCommentByAuthorId(authorId as string);

        res.status(201).json({
            status: true,
            message: "Comment retrieved successfully",
            data: result
        })

    } catch (error) {
        const message = error instanceof Error ? error.message : "Comment Retrieved Failed";
        res.status(500).json({
            status:false,
            message: message,
            message2: error
        })        
    }
}


const deleteComment = async(req: Request, res: Response)=> {

    try {
        const user = req.user
        const {commentId} = req.params;
        
        const result = await commentService.deleteComment(user?.id as string , commentId as string);

        res.status(201).json({
            status: true,
            message: "Comment Deleted successfully",
            data: result
        })

    } catch (error) {
        const message = error instanceof Error ? error.message : "Comment deletion Failed";
        res.status(500).json({
            status:false,
            message: message,
            message2: error
        })        
    }
}



const updateComment = async(req: Request, res: Response)=> {

    try {
        const user = req.user
        const {commentId} = req.params;
        
        const result = await commentService.updateComment( commentId as string, req.body, user?.id as string);

        res.status(201).json({
            status: true,
            message: "Comment Updated successfully",
            data: result
        })

    } catch (error) {
        const message = error instanceof Error ? error.message : "Comment Update Failed";
        res.status(500).json({
            status:false,
            message: message,
            message2: error
        })        
    }
}


const moderateComment = async(req: Request, res: Response)=> {

    try {
        const {commentId} = req.params;
        
        const result = await commentService.moderateComment( commentId as string, req.body);

        res.status(201).json({
            status: true,
            message: "Comment Updated successfully",
            data: result
        })

    } catch (error) {
        const message = error instanceof Error ? error.message : "Comment Update Failed";
        res.status(500).json({
            status:false,
            message: message,
            message2: error
        })        
    }
}




export const commentController = {
    createComment,
    getCommentById,
    getCommentByAuthorId,
    deleteComment,
    updateComment,
    moderateComment
}