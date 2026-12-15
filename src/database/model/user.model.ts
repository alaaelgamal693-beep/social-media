import mongoose, { type HydratedDocument } from "mongoose"
import {GenderEnum ,RoleEnum,ProviderEnum, type IUser, myHash, encryption, InternalException} from "../../common"


const userSchema = new mongoose.Schema<IUser>({
    data :{
        name :String
    },
    firstName:{
        type :String,
        maxLenght : 50,
        minLLenght : 2,
        required :true
    },
    lastName:{
        type :String,
        maxLenght : 50,
        minLLenght : 2,
        required :true
    },
    email :{
        type :String,
        maxLenght : 100,
        minLLenght : 5,
        required :true,
        unique : true
    },
    gender : {
        type : Number,
        enum : GenderEnum,
        default : GenderEnum.male
    },
    password :{
        type : String,
        required : function(this : IUser){
            return this.provider! == ProviderEnum.system
        },
    },
    phone:{
        type : String,
    },
    role:{
        type : Number,
        enum : RoleEnum,
        default : RoleEnum.user
    },
    provider : {
        type : Number,
        enum : ProviderEnum,
        default : ProviderEnum.system
    },
    image :String,
    confirmEmail : Date,
    changeCredenitalsAt : Date,
    deletedAt: Date
},{
    timestamps :true,
    strict : true,
    strictQuery : true,
    toJSON : {
        virtuals : true
    },
    toObject:{
        virtuals : true
    },
    autoIndex : true
})

// userSchema.virtual("userName").set(function(value){
//     let [firstName, lastName] = value.split(" ")
//     this.firstName = firstName
//     this.lastName = lastName
// }).get(function(){
//     return `${this.firstName} ${this.lastName}`
// })


// userSchema.pre("validate", function(){
//     console.log({
//         from : "pre validate",
//         doc : this
//     })
// })




// userSchema.post("validate", function(){
//     console.log({
//         from : "post validate",
//         doc : this
//     })
// })


userSchema.pre("save", async function(this : HUser & {wasNew:boolean}){
    console.log({
        from : "pre save",
        doc : this
    })
    this.wasNew = this.isNew
    if (this.isModified("password")){
        this.password = await myHash({
        plainText: this.password
    })
    }
    if(this.isModified("password")){
        this.phone = encryption(this.phone ?? undefined)


    }
})

userSchema.post("save", function(this : HUser & {wasNew:boolean}){
    console.log(this.wasNew)
    console.log({
        from : "post save",
        doc : this
    })
})





userSchema.pre("deleteOne" , function(){
    
    this.setQuery({...this.getQuery(), deleteAt: {$exists: true}})
    

})


userSchema.pre("updateOne" , function(){
    let query = this.getQuery()
    let update:any = this.getUpdate()
    if(!update) throw new InternalException()

    if(update["$unset"] && update["$unset"]?.deletedAt){
        this.setQuery({...query , deleteAt: {$exists: true}})

    }else{
        this.setQuery({...query , deleteAt: {$exists: false}})
    }
})


userSchema.pre(["findOne" , "findOneAndUpdate" , "findOneAndDelete"], function(){
    let options = this.getOptions()

    if(options.paranoid !== false)
    this.setQuery({...this.getQuery(), deletedAt: {$exists:false}})
})




export type HUser = HydratedDocument<IUser> 
export const userModel = mongoose.model<IUser>("User", userSchema)