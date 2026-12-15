import {config} from "dotenv"
import {resolve} from "node:path"



const envFilePath = resolve (`.env.${process.env.NODE_ENV}`)
config({
    path : envFilePath
})



    export const PORT : number = Number(process.env.PORT)

    if(!process.env.DB_URI) throw new Error("DB_URI is not defined")
    export const DB_URI : string = process.env.DB_URI!
    export const SALT : number = Number(process.env.SALT)
    export const ENC_KEY : string = process.env.ENC_KEY!
    export const ENC_IV_LENGTH : number = Number(process.env.ENC_IV_LENGTH)
    export const ENC_ALGO : string = process.env.ENC_ALGO!
    export const JWT_ACCESS_ADMIN_SECRET : string = process.env.JWT_ACCESS_ADMIN_SECRET!
    export const JWT_REFRESH_ADMIN_SECRET : string = process.env.JWT_REFRESH_ADMIN_SECRET!
    export const JWT_ACCESS_USER_SECRET : string = process.env.JWT_ACCESS_USER_SECRET!
    export const JWT_REFRESH_USER_SECRET : string = process.env.JWT_REFRESH_USER_SECRET!
    export const JWT_ACCESS_EXP = process.env.JWT_ACCESS_EXP!
    export const JWT_REFRESH_EXP = process.env.JWT_REFRESH_EXP!
    export const GOOGLE_CLIENT_ID : string[] = process.env.GOOGLE_CLIENT_ID!.split(",")
    export const REDIS_URI : string = process.env.REDIS_URI!
    export const EMAIL_USER : string = process.env.EMAIL_USER!
    export const EMAIL_PASS : string = process.env.EMAIL_PASS!
    export const ORIGINS : string[] = process.env.ORIGINS!.split(",")

