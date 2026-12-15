import {hash, compare , genSalt} from  "bcrypt"
import {HashEnum} from "../enums/hash.enum.js"
import argon2 from "argon2"
import { SALT } from "../../config/config.service.js"




export const myHash = async ({plainText , minor = "b" , lib = HashEnum.argon2}:{
    plainText : string,
    minor?: "a" | "b",
    lib? : HashEnum
}): Promise<string>=> {

    switch(lib){
        case HashEnum.bcrypt:
            let salt = await genSalt(SALT , minor)
            let result = await hash(plainText , salt)
            return result
            break;

        case HashEnum.argon2:
            return await argon2.hash(plainText)
            break;
    }
}


export const myCompare = async ({plainText, encrypted , lib = HashEnum.bcrypt}:{
    plainText : string,
    encrypted : string,
    lib? : HashEnum
}) : Promise <boolean>=> {
    switch(lib){
        case HashEnum.bcrypt:
            return await compare(plainText , encrypted)
            break;

        case HashEnum.argon2:
            return await argon2.verify(encrypted, plainText)
            break;
    }
}
