import type { Request, Response, NextFunction } from "express";
import type { langEnum } from "../index";
import type { ZodType } from "zod";


type validationSchema = (lang : langEnum) => ZodType
export const validation = (schema :validationSchema) => {
    return (req : Request ,res : Response ,next : NextFunction) => {

        const lang : number = Number(req.headers['accept-language']) || 1;

        let { success, error, data } = schema(lang).safeParse({
            params: req.params,
            body: req.body,
            query: req.query,
            headers: req.headers
        })

        if (!success) {
            throw error;
        }

        // req.validate = data;
        next();
    }
}
