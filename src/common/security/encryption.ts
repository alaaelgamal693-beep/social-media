import crypto from "node:crypto"
import { ENC_ALGO, ENC_IV_LENGTH, ENC_KEY } from "../../config/config.service"
import { InternalException } from "../exceptions/exceptions"



let key = Buffer.from(ENC_KEY, "hex")


export const encryption =(plaintext : string):string => {
    if(plaintext == undefined) return plaintext
    const iv = crypto.randomBytes(ENC_IV_LENGTH)
    let cipherIv = crypto.createCipheriv(ENC_ALGO ,key, iv)
    let result = cipherIv.update(plaintext , "utf-8" , "hex")
    result += cipherIv.final("hex")
    return `${iv.toString("hex")}::${result}`
}


export const decryption = (cyphertext : string) :string =>{
    let [hexIv , encrypted] = cyphertext.split("::")
    if(!hexIv) throw new InternalException("hexIv missing")
    if(!encrypted) throw new InternalException("encrypted missing")
    const iv = Buffer.from(hexIv , "hex")
    const decipherIv = crypto.createDecipheriv(ENC_ALGO , key , iv)
    let result = decipherIv.update(encrypted , "hex" , "utf-8")
    result += decipherIv.final("utf-8")
    return result
}