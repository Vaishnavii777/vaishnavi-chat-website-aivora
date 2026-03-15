import { NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { connectDB } from "@/lib/db"
import User from "@/models/User"

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const { email, otp, newPassword } = await req.json()

    if (!email || !otp || !newPassword) {
      return NextResponse.json({ error: "Email, code, and new password are required." }, { status: 400 })
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user || !user.resetOtp || !user.resetOtpExpiry) {
      return NextResponse.json({ error: "Invalid or expired reset code." }, { status: 400 })
    }

    if (user.resetOtp !== otp || user.resetOtpExpiry < new Date()) {
      return NextResponse.json({ error: "Invalid or expired reset code." }, { status: 400 })
    }

    user.password = await bcrypt.hash(newPassword, 10)
    user.resetOtp = undefined
    user.resetOtpExpiry = undefined
    await user.save()

    return NextResponse.json({ message: "Password updated successfully. You can now log in." })
  } catch (error) {
    console.error("[Auth/VerifyReset]", error)
    return NextResponse.json({ error: "Internal server error." }, { status: 500 })
  }
}

