import type { NextFunction ,Request ,Response } from "express"
import { ApplicationException } from "../exceptions/exceptions"
import { ZodError } from "zod"

export const errorHandler = (err :ApplicationException, req :Request, res :Response, next :NextFunction) => {
    if(err instanceof ZodError){
        err.message = JSON.parse(err.message)
    }
    res.status(err.status ||500).json({
        message: err.message || "Internal Server Error",
        ...(process.env.NODE_ENV == "production" ? {} : {stack: err.stack})
    })
}