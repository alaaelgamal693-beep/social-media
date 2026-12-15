import type {NextFunction ,  Request  ,  Response} from "express";
import express from "express";
import * as routers from "./module"
import { errorHandler, InternalException, NotFoundException } from "./common";
import { PORT } from "./config/config.service";
import { dbconnect } from "./database/connection";
import cors from "cors"
import { userModel } from "./database";


const app : express.Application = express()

app.use(cors({}))


dbconnect().then(()=>{
    app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
})
})




app.use(express.json())
app.get("/" , (req : Request ,res : Response ,next : NextFunction)=>{

    res.status(200).json({
        message: "hello"
    })
})


app.use("/auth" , routers.authRouter)


// async function test(){
//     await userModel.create({
//         email : `rewanelgaml${(Math.random()*10).toFixed(0)}@gmail.com`,
//         userName : "rawan atef",
//         password : "123456789",
//         phone : "209483593",
//         data :{
//             name :"test"
//         }
//     })

//     let user = await userModel.findOne({_id :""}, {},{paranoid : false} )
//     if(!user) throw new NotFoundException()

//     let result = await user.deleteOne
//     console.log(result)
// }
// test()

app.use(errorHandler)