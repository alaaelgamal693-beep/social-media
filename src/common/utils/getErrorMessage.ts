
import {langEnum} from "../enums/lang.enum"

export default (key : {ar :string, en : string}, lang:langEnum) => {
    let langString: "ar" | "en" = lang == langEnum.ar ? "ar" : "en";
    return key[langString]
}

let messages :any = {
    shortPassword: {
        ar: "كلمة السر قصيرة جداً",
        en: "password is too short"
    },
    invalidEmail: {
        ar: "ايميل غير صالح",
        en: "Invalid Email"
    }
}

export const keys = messages;