import {z} from "zod"
import { loginSchema} from "../auth.schema"

export type loginDTO = z.infer< ReturnType <
    typeof loginSchema>
    >["body"]



export interface ILoginResponse{
    accessToken: string;
    refreshToken : string
}