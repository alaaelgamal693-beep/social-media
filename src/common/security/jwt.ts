
import jwt, {type SignOptions } from "jsonwebtoken"
import { tokenTypeEnum } from "../enums/tokenType.enum.js"
import { RoleEnum } from "../enums/role.enum.js"
import { randomBytes } from "node:crypto"
import { JWT_ACCESS_ADMIN_SECRET, JWT_ACCESS_EXP, JWT_ACCESS_USER_SECRET, JWT_REFRESH_ADMIN_SECRET, JWT_REFRESH_EXP, JWT_REFRESH_USER_SECRET } from "../../config/config.service.js"
import { cacheService, type CacheService } from "../services/cache.service.js"
import { BadRequestException, InternalException, UnauthorizedException } from "../exceptions/exceptions.js"
import { UserRepo, userRepo } from "../repository/user.repo.js"
import { Types } from "mongoose"

type JWTPayload = {
    iss?: string;
    sub?: string;
    aud?: string | string[];
    exp?: number;
    nbf?: number;
    iat: number;
    jti?: string;
}

interface ISignOptions {
    audience: RoleEnum[];
    expiresIn?: string | number;
    jwtid?: string;
    notBefore?: string | number | undefined;
    subject?: string | undefined;
    issuer?: string | undefined
}


export class TokenService{
    cacheService : CacheService
    userRepo: UserRepo
    constructor(){
        this.cacheService = cacheService
        this.userRepo = userRepo
    }


    createTokens = ({ payload = {}, options}:{
        payload?: string | Buffer | object,
        options: ISignOptions,
    }) => {
        if(!options.audience || !Array.isArray(options.audience)){
            throw new BadRequestException("audience must be an array")
        }
    let secrets = this.getRoleSecret(options.audience[0] as RoleEnum)
    let jwtid = randomBytes(10).toString("hex")

    let accessToken = this.createToken({
        payload,
        options: {
            expiresIn: JWT_ACCESS_EXP as any ,jwtid
        },
        secret: secrets.access
    })

    let refreshToken = this.createToken({
        payload,
        options: {
            expiresIn: JWT_REFRESH_EXP as any, jwtid
        },
        secret: secrets.refresh
    })

    return { accessToken, refreshToken }
}

getSecret = ({ tokenType = tokenTypeEnum.ACCESS, role = RoleEnum.user }:{
    tokenType?: tokenTypeEnum,
    role?: RoleEnum
}) => {
    let secrets = this.getRoleSecret(role)
    return tokenType === tokenTypeEnum.REFRESH ? secrets.refresh : secrets.access
}

getRoleSecret = (role : RoleEnum) => {
    switch (role) {
        case RoleEnum.admin:
            return {
                access: JWT_ACCESS_ADMIN_SECRET,
                refresh: JWT_REFRESH_ADMIN_SECRET,
            }
        default:
            return {
                access: JWT_ACCESS_USER_SECRET,
                refresh: JWT_REFRESH_USER_SECRET,
            }
            
    }
}

createToken = ({ payload = {}, options = {}, secret }:{
    payload: string | Buffer | object,
    options: SignOptions,
    secret : string
}) => {
    return jwt.sign(payload, secret, options)
}

verifyToken = async ({ token, tokenType = tokenTypeEnum.ACCESS }:{
    token :string,
    tokenType?: tokenTypeEnum
}) => {

    let { aud, sub, jti, iat } = jwt.decode(token) as JWTPayload
    if(!aud || (aud && Array.isArray(aud) && aud?.length < 1)) throw new InternalException("aud is missing")

    let isRevoked = await this.cacheService.get({
        key: this.cacheService.userRevokeKey({ userId: sub!, jti:jti! })
    })
    if (isRevoked) throw new UnauthorizedException("This token is revoked")


        let user = await this.userRepo.findById({
            id: Types.ObjectId.createFromHexString(sub!),
            projection: { changeCredenitalsAt: 1 }
        })
        
        let changeCredenitalAt = Math.ceil(
            (user?.changeCredenitalsAt?.getTime() ?? 0) / 1000
        )
        if (changeCredenitalAt > iat) {
            throw new UnauthorizedException("This token is revoked")
        }

    let role = Number(aud[0]);

    return jwt.verify(token, this.getSecret({ tokenType, role }))
}

}


export const tokenService = new TokenService()

