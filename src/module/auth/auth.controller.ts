import {Router, type NextFunction ,type Request ,type Response} from "express"
import {authService} from "./auth.service.js"
import { responseFormatter, validation } from "../../common/middleware"
import { confirmEmailSchema, loginSchema, loginWithGoogleSchema, signupSchema } from "./auth.schema"
import type { IResponse, IUser } from "../../common"
import type { ILoginResponse } from "./dto/login.dto"


export const authRouter = Router()


authRouter.post("/signUp",
    validation(signupSchema)
    ,responseFormatter(
    async(req : Request, res : Response, next : NextFunction) : Promise<IResponse<IUser>>=>{
    let data = await authService.signup(req.validate.body)
    return {
        message : "user created",
        data,
        status :201
    }
}))



authRouter.post("/confirm-email",
    validation(confirmEmailSchema)
    ,responseFormatter(
    async(req : Request, res : Response, next : NextFunction) : Promise<IResponse<IUser>>=>{
    let data :IUser = await authService.confirmEmail(req.validate.body)
    return {
        message : "user confirmed",
        data,
        status :200
    }
}))



authRouter.post("/login",
    validation(loginSchema)
    ,responseFormatter(
    async(req : Request, res : Response, next : NextFunction) : Promise<IResponse<IUser>>=>{
    let data :ILoginResponse = await authService.login(req.validate.body)
    return {
        data
    }
}))



authRouter.post("/loginWithGmail",
    validation(loginWithGoogleSchema)
    ,responseFormatter(
    async(req : Request, res : Response, next : NextFunction) : Promise<IResponse<IUser>>=>{
    let {data , status}:{data :ILoginResponse , status: number} = await authService.loginWithGmail(req.validate.body)
    return {
        data,
        status
    }
}))