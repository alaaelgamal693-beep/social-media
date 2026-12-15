import type { GenderEnum, ProviderEnum, RoleEnum } from "../enums"


export interface IUser {
    data : {
        name : string
    }
    firstName:string,
    lastName:string,
    userName?: string,
    email :string,
    gender : GenderEnum,
    password :string,
    phone:string,
    role: RoleEnum,
    provider :ProviderEnum,
    image? :string,
    confirmEmail? : Date,
    changeCredenitalsAt? : Date,

    createdAt: Date,
    updatedAt: Date,
    deletedAt:Date
}