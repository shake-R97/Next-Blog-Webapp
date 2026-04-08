import express from 'express'
import { postRouter } from './modules/post/post.router';
import { toNodeHandler } from "better-auth/node";
import { auth } from './lib/auth';
import cors from 'cors'
import { commentRouter } from './modules/comment/comment.router';
import errorHandler from './middlewares/globalErrorHandler';
import notFound from './middlewares/notFound';

const app = express();

app.use(cors({
    origin: process.env.APP_URL || "http://localhost:3000",
    credentials: true
}))

app.use(express.json());



// auth for signup&in
app.all('/api/auth/{*any}', toNodeHandler(auth));

// post api's
app.use('/posts', postRouter)

// comment api's
app.use('/comments', commentRouter)


app.get('/', (req , res)=>{
    res.send('Hello world')
})

app.use(notFound)

app.use(errorHandler)

export default app;