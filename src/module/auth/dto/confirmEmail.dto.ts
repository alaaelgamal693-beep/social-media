import {z} from "zod"
import { confirmEmailSchema} from "../auth.schema"

export type confirmEmailDTO = z.infer< ReturnType <
    typeof confirmEmailSchema>
    >["body"]