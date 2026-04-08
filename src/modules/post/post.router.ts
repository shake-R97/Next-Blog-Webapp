import express from "express";
import { postController } from "./post.controller";
import auth, { UserRole } from "../../middlewares/auth";


const router = express.Router();

router.get("/",
    postController.getAllPost
)

router.get(
    '/:postId', 
    postController.getPostById)


router.get(
    "/all/my-post",
    auth(UserRole.USER , UserRole.ADMIN),
    postController.getSpecificAllPosts
)

router.get(
    "/stats/all",
    auth(UserRole.ADMIN),
    postController.getStats
)

router.post(
    '/',
    auth(UserRole.USER, UserRole.ADMIN),
    postController.createPost)

router.patch(
    "/update-post/:postId",
    auth(UserRole.ADMIN, UserRole.USER),
    postController.updatePost
)

router.delete(
    "/delete/:postId",
    auth(UserRole.ADMIN, UserRole.USER),
    postController.deletePost
)


export const postRouter = router;