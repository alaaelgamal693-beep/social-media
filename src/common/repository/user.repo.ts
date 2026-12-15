import { userModel } from "../../database";
import type { IUser } from "../interface";
import { BaseRepository } from "./base.repo";

export class UserRepo extends BaseRepository<IUser>{


    constructor(){
        super(userModel)
    }
}


export const userRepo = new UserRepo()