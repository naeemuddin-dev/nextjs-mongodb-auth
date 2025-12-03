import {connect} from "@/dbConfig/dbConfig";
import User from "@/models/userModel";
import { NextRequest, NextResponse } from "next/server";
import bcryptjs from "bcryptjs";
import jwt from "jsonwebtoken";
import { isValidEmail, normalizeEmail } from "@/utils/validation";
import { allowRequest, rateLimitKey } from "@/utils/rateLimiter";

connect()

export async function POST(request: NextRequest){
    try {

        const reqBody = await request.json()
        const {email, password} = reqBody;

        const key = rateLimitKey(request, "login");
        if (!allowRequest(key, 10, 60 * 1000)) {
            return NextResponse.json({error: "Too many login attempts. Try again in a minute."}, {status: 429})
        }

        if (!email || !password) {
            return NextResponse.json({error: "Email and password are required"}, {status: 400})
        }

        if (!isValidEmail(email)) {
            return NextResponse.json({error: "Please use a valid email address"}, {status: 400})
        }
        const normalizedEmail = normalizeEmail(email);

        //check if user exists
        const user = await User.findOne({email: normalizedEmail})
        if(!user){
            return NextResponse.json({error: "User does not exist"}, {status: 400})
        }

        if (!(user.isVerified || user.isVerfied)) {
            return NextResponse.json({error: "Please verify your email before logging in."}, {status: 403})
        }

        //check if password is correct
        const validPassword = await bcryptjs.compare(password, user.password)
        if(!validPassword){
            return NextResponse.json({error: "Invalid password"}, {status: 400})
        }
        
        //create token data
        const tokenData = {
            id: user._id,
            username: user.username,
            email: user.email
        }
        //create token
        const token = await jwt.sign(tokenData, process.env.TOKEN_SECRET!, {expiresIn: "1d"})

        const response = NextResponse.json({
            message: "Login successful",
            success: true,
        })
        response.cookies.set("token", token, {
            httpOnly: true, 
            
        })
        return response;

    } catch (error: any) {
        return NextResponse.json({error: error.message}, {status: 500})
    }
}
