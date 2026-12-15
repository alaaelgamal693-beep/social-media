import type { NextFunction ,Request, Response } from "express";
import type { IResponse } from "../interface";

export const responseFormatter = (handler:Function) => {
    return async (req :Request, res :Response, next :NextFunction) => {
        let data : IResponse<any> = await handler(req, res, next)
        res.status(data?.status ||200).json({
            message: data?.message || "done",
            data : data?.data ?? {}
        })
    }
}