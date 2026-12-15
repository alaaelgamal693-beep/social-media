import { createClient, type RedisClientType } from "redis";
import { REDIS_URI } from "../../config/config.service";
import type { emailEventsEnum } from "../enums";


export class CacheService{
    private client : RedisClientType
    constructor(){
        this.client = createClient({url : REDIS_URI})
        this.connect()
    }


    async connect(){
        try{
            await this.client.connect()
            console.info("redis connected")
        }catch(err){
            throw err;
        }
    }

    set= async({key , value ,ttl}:{
        key : string , value :any , ttl? : number
    })=>{
        if(typeof value != "string"){
            value = JSON.stringify(value)
        }
        return await this.client.set(key , value , {...(ttl ? {EX: ttl} : {})})
    }


    get = async({key} : {key :  string}): Promise<string | null>=>{
        let data :string |null = await this.client.get(key)
        if(typeof data == "string"){
            try{
                return JSON.parse(data)
            }catch{
                return data
            }
        }else{
            return data
        }
    
    }

    incrBy = async({key , incr=1} : {key : string , incr? :number}): Promise<number>=>{
        return await this.client.incrBy(key ,incr)
    }

    ttl = async ({key}: {key :string}):Promise<number>=>{
        return await this.client.ttl(key)
    }


    expire = async ({key , ttl}: {key :string , ttl : number }):Promise<number>=>{
        return await this.client.expire(key , ttl)
    }


    exists =async ({key} : {key :string }):Promise<number> =>{
        return await this.client.exists(key)
    }


    del = async({keys} : {keys :string[]}):Promise<number> =>{
        return await this.client.del(keys)
    }


    keys = async({prefix} : {prefix :string}):Promise<string[]> =>{
        return await this.client.keys(`${prefix}*`)
    }


    delByPrefix = async({prefix} : {prefix :string})=>{
        let data = await this.keys({prefix})
        if(data.length == 0) return 0
        return await this.client.del(data)
    }



userKeyBase = ({userId} :{userId: string})=>{
    return `user::${userId}`
}


userRevokeKey = ({userId , jti} :{userId: string ,jti : string})=>{
    return `${this.userKeyBase({userId})}::revoke::${jti}`
}


userOtpKey = ({userId} :{userId: string})=>{
    return `${this.userKeyBase({userId})}::otp`
}


userSubjectedOtpKey = ({userId , subject} :{userId: string , subject : emailEventsEnum} )=>{
    return `${this.userOtpKey({userId})}::${subject}`
}


userOtpTrailsKey = ({userId , subject} :{userId: string , subject : emailEventsEnum})=>{
    return `${this.userSubjectedOtpKey({userId , subject})}::trails`
}


userWrongOtpTrailsKey = ({userId , subject} :{userId: string , subject : emailEventsEnum})=>{
    return `${this.userOtpTrailsKey ({userId , subject})}::wrong`
}


userBlockKey = ({userId , subject} :{userId: string , subject : emailEventsEnum})=>{
    return `${this.userSubjectedOtpKey({userId , subject})}::block`
}
}


export const cacheService = new CacheService