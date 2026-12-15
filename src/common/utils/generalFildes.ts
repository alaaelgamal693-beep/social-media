import mongoose from "mongoose"
import {z} from "zod"
import getErrorMessage , {keys} from "./getErrorMessage"
import { langEnum } from "../enums/lang.enum"


export default {
    password: (lang:langEnum) => z.string().min(5, {
        error: getErrorMessage(keys.shortPassword, lang)
    }).max(20),
    id :(lang:langEnum)=>z.string().length(24).refine((data)=> mongoose.Types.ObjectId.isValid(data)),
    file : (lang:langEnum)=> z.strictObject({
        fieldname: z.string(),
        originalname: z.string(),
        encoding: z.string(),
        mimetype: z.string(),
        size :z.number(),
        buffer : z.instanceof(Buffer).optional(),
        path : z.string(),
        destination : z.string().optional(),
        filename : z.string().optional()
    }),
    
        limit : (lang:langEnum)=>z.coerce.number().default(10),
        page : (lang:langEnum)=>z.coerce.number().default(1)

}