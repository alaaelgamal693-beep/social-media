import mongoose from "mongoose"
import { DB_URI } from "../config/config.service"


export const dbconnect = async ()=>{
    try{
        await mongoose.connect(DB_URI)
        await mongoose.syncIndexes()
        console.info("DB connected")
    } catch (e:any){{
        console.error(e.message)
        process.exit(1)
    }}
}