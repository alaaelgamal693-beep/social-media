import { BadRequestException, cacheService, CacheService, ConflictException, emailEvents, emailEventsEnum, encryption, ForbiddenException, HashEnum, myCompare, myHash, NotFoundException, ProviderEnum, tokenService, TokenService, TooManyRequestsException, UnauthorizedException, userRepo, type IUser, type UserRepo } from "../../common/index.js"
import type { signUpDTO } from "./dto/signUp.dto"
import type { confirmEmailDTO } from "./dto/confirmEmail.dto"
import type { Types } from "mongoose"
import type { ILoginResponse, loginDTO } from "./dto/login.dto"
import { OAuth2Client } from "google-auth-library"
import { GOOGLE_CLIENT_ID } from "../../config/config.service"




export class AuthService  {
    private readonly client : OAuth2Client
    private userRepo: UserRepo
    private cacheService : CacheService
    private tokenService : TokenService
    constructor(){  
        this.userRepo = userRepo
        this.cacheService = cacheService
        this.tokenService = tokenService
        this.client = new OAuth2Client()
    }


    private createAndSendOtp = async({user,subject , maxTrails =5 , blockDuration = 900 }:{
        user : IUser & {_id : Types.ObjectId},
        subject : emailEventsEnum,
        maxTrails?: number,
        blockDuration?: number
    })=>{
    let userId = user._id.toString()


    let currentBlockTtl = await this.cacheService.ttl({key :this.cacheService.userBlockKey({userId , subject})})
    if(currentBlockTtl > 0){
        throw new UnauthorizedException(`You cant request new otp , please try again after ${Math.ceil(currentBlockTtl / 60)} minutes`)
    }

    let otp = Math.trunc(Math.random() * 10000).toString().padStart(4, "0")
    let userTrails = await this.cacheService.get({key : this.cacheService.userOtpTrailsKey({userId, subject })})
    if(Number(userTrails) >= maxTrails){
        await this.cacheService.set({
            key : this.cacheService.userBlockKey({userId , subject}),
            value : 1,
            ttl : blockDuration
        })
        throw new TooManyRequestsException(`Too many requests, try again after ${Math.ceil(blockDuration / 60)} minutes`)
    }
    await this.cacheService.set({
        key: this.cacheService.userSubjectedOtpKey({userId, subject}),
        value: otp,
        ttl: 300
    })

    emailEvents.emit(subject , {
        receivers: { to: user.email },
        otp
    })
    await this.cacheService.incrBy({key : this.cacheService.userOtpTrailsKey({userId, subject }) })
}



    signup = async (data :signUpDTO) => {
        let exists = await this.userRepo.findOne({
            filter: { email: data.email },
            projection: { email: 1 },
            options:{paranoid : false}
        })

        if (exists) throw new ConflictException("user already exists")
        let user = await this.userRepo.create({ data })
        await this.createAndSendOtp({user , subject: emailEventsEnum.SIGNUP})
        
        return user
    }

    private verifyOtp = async({userId , subject ,otp}:{
        userId : string,
        subject : emailEventsEnum,
        otp : string
    })=>{
    let blockedUntil = await this.cacheService.ttl({key : this.cacheService.userBlockKey({userId , subject})})
        if(blockedUntil > 0){
        throw new UnauthorizedException(`please try again after ${Math.ceil(blockedUntil / 60)} minutes`)
    }

        let WrongOtpTrails = await this.cacheService.get({
            key : this.cacheService.userWrongOtpTrailsKey({ userId ,subject})
        })

        if(WrongOtpTrails && Number(WrongOtpTrails) >= 5){
            await this.cacheService.set({
                key : this.cacheService.userBlockKey({userId , subject}),
                value : 1,
                ttl : 900
            })
            throw new TooManyRequestsException("Too many requests try again after 15 minutes")
        }
        
        let stored = await this.cacheService.get({ 
            key: this.cacheService.userSubjectedOtpKey({userId , subject }),
        })

        if (stored != otp) {
            await this.cacheService.incrBy({
                key : this.cacheService.userWrongOtpTrailsKey({userId , subject})
            })
            throw new BadRequestException("wrong otp")
        }
}


    confirmEmail = async ({ email, otp }: confirmEmailDTO) : Promise<IUser>=>{
        try{
            let user = await this.userRepo.findOne({filter:{email}})
            if (!user) {
                throw new NotFoundException("user not found")
            }
            let userId  = user._id.toString()
            let subject = emailEventsEnum.SIGNUP

            await this.verifyOtp({userId, subject ,otp})


            user.confirmEmail = new Date()
            await user.save()
            await this.cacheService.delByPrefix({prefix : this.cacheService.userBlockKey({userId , subject })})
            return user.toObject()
        }catch(e){
            throw e
        }
    }


    login = async ({ email, password } : loginDTO): Promise<ILoginResponse> => {
        let user = await this.userRepo.findOne({filter:{email}, options: {lean:true}})
        
        if (!user) throw new NotFoundException("user not found")
        if (!user.confirmEmail){
            await this.createAndSendOtp({user , subject : emailEventsEnum.SIGNUP})
            throw new ForbiddenException("user not confirmed , check your email")
        }
        let matchPassword = await myCompare({ plainText: password, encrypted: user.password, lib: HashEnum.argon2 })
        if (!matchPassword) throw new NotFoundException("user not found")

        let tokens = this.tokenService.createTokens({
            options: { subject: user._id.toString(), issuer: "ali" , audience : [user.role] },
        })

        return tokens
    }


    loginWithGmail =async (data : {idToken : string})=>{ 
    const ticket = await this.client.verifyIdToken({
        idToken: data.idToken,
        audience: GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if(!payload) throw new NotFoundException()
    let {email , email_verified , picture , name } = payload
    if(!email) throw new BadRequestException()
    if(!email_verified) throw new UnauthorizedException("this email is not verified")
    let status = 200
    let user = await this.userRepo.findOne({filter : {email}})

    if(!user){
        user = await this.userRepo.create({
            data: {
                email,
                image: picture,
                userName: name,
                provider: ProviderEnum.google
            }
        })
        status = 201
    }
    return {data : this.tokenService.createTokens({
        options: { subject: user.id || user._id.toString(), issuer: "ali" , audience: [user.role] },
    }), status}
}
    
}


export const authService= new AuthService()