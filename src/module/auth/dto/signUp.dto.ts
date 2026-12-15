import {z} from "zod"
import { signupSchema } from "../auth.schema"

export type signUpDTO = z.infer< ReturnType <
    typeof signupSchema>
    >["body"]