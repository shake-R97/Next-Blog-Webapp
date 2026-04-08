import { Request, Response } from "express";

function notFound (req: Request, res: Response) {

    res.status(404).json({
        status: false,
        message: "The routes does not exist!",
        path: req.originalUrl,
        time: Date()
    })
}

export default notFound;