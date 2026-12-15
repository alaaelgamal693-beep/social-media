import {createTransport, type SMTPSentMessageInfo} from "nodemailer";
import { EMAIL_PASS, EMAIL_USER } from "../../config/config.service";



export const transporter = createTransport({
    service : "gmail",
    auth : {
        user: EMAIL_USER,
        pass: EMAIL_PASS
    }
})


const verifyTransporter = async () => {
    try {
        await transporter.verify()
        console.log("server is ready to take out messages")
    } catch (err) {
        console.log("Verification failed", err)
    }
}

verifyTransporter()


export const sendMail=async({
    receivers,
    subject,
    html
}:{
    receivers:{
        to : string[],
        cc?: string[],
        bcc?: string[]
    },
    subject : string,
    html : string
})=>{
try{
    let info:SMTPSentMessageInfo =  await transporter.sendMail({
        from : `social-media<${EMAIL_USER}`,
        ...receivers,
        subject,
        html
    })
    console.log(info)
}catch(e){
    console.error(e)
}
}

