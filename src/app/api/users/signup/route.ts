import {connect} from "@/dbConfig/dbConfig";
import User from "@/models/userModel";
import { NextRequest, NextResponse } from "next/server";
import bcryptjs from "bcryptjs";
import { sendEmail } from "@/helpers/mailer";
import {
    isStrongPassword,
    isValidEmail,
    normalizeEmail,
  } from "@/utils/validation";
import { allowRequest, rateLimitKey } from "@/utils/rateLimiter";


connect()


export async function POST(request: NextRequest){
    try {
        const reqBody = await request.json()
        const {username, email, password} = reqBody

        const key = rateLimitKey(request, "signup");
        if (!allowRequest(key, 10, 5 * 60 * 1000)) {
            return NextResponse.json({error: "Too many signups from this network. Try again soon."}, {status: 429})
        }

        if (!username || !email || !password) {
            return NextResponse.json({error: "Username, email, and password are required"}, {status: 400})
        }

        if (!isValidEmail(email)) {
            return NextResponse.json({error: "Please provide a valid email"}, {status: 400})
        }

        if (!isStrongPassword(password)) {
            return NextResponse.json({error: "Password must be at least 8 characters and include a number"}, {status: 400})
        }

        const normalizedEmail = normalizeEmail(email);

        //check if user already exists
        const user = await User.findOne({email: normalizedEmail})

        if(user){
            return NextResponse.json({error: "User already exists"}, {status: 400})
        }

        //hash password
        const salt = await bcryptjs.genSalt(10)
        const hashedPassword = await bcryptjs.hash(password, salt)

        const newUser = new User({
            username,
            email: normalizedEmail,
            password: hashedPassword
        })

        const savedUser = await newUser.save()

        //send verification email

        await sendEmail({email: normalizedEmail, emailType: "VERIFY", userId: savedUser._id})

        return NextResponse.json({
            message: "User created successfully. Please check your email to verify your account.",
            success: true,
            savedUser
        })
        
        


    } catch (error: any) {
        return NextResponse.json({error: error.message}, {status: 500})

    }
}
