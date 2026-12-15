import { z } from "zod";
import { GenderEnum ,langEnum ,gf, getErrorMessage} from "../../common";
import { keys } from "../../common/utils/getErrorMessage";


export const loginSchema = (lang :langEnum) => z.object({
    body: z.strictObject({
        email: z.email({
            error : getErrorMessage(keys.invalidEmail ,lang)
        }),
        password: gf.password(lang)
    })
});


export const loginWithGoogleSchema = (lang :langEnum) => z.object({
    body: z.strictObject({
        
        idToken: z.string()
    })
});



export const signupSchema = (lang :langEnum) => z.object({
    body: loginSchema(lang).shape.body.safeExtend({
        userName: z.string({error : "not a string"}).min(5 , {error : "minimum is 5"}),
        confirmPassword: z.string(),
        phone: z.e164({pattern : /^01[0-25]\d{8}$/}),
        gender: z.enum(GenderEnum),
        })
        .superRefine(({ password, confirmPassword, userName, email }, ctx) => {
        if (password !== confirmPassword) {
            ctx.addIssue({
            code: "custom",
            path: ["confirmPassword"],
            message: "confirm password doesn't match password",
            });
        }

        if (!userName.includes(" ")) {
            ctx.addIssue({
            code: "custom",
            path: ["userName"],
            message: "userName must include space",
            });
        }
    }),
    query : z.strictObject({
        test : z.stringbool({
            truthy : ["true"],
            falsy : ["false"],
        })
    })
})


export const confirmEmailSchema = (lang : langEnum) => z.object({
    body : z.strictObject({
        email : z.email({
            error : getErrorMessage(keys.invalidEmail ,lang),
        }),
        otp :z.string().max(4).min(4)
    })
})

