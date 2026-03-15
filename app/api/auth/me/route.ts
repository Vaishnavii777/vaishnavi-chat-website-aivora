import { NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { connectDB } from "@/lib/db"
import User from "@/models/User"

const JWT_SECRET = process.env.JWT_SECRET || "aivora-secret-key-change-in-production"

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("aivora_token")?.value
    if (!token) return NextResponse.json({ user: null })

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
    await connectDB()
    const user = await User.findById(decoded.userId).select("-password -resetOtp -resetOtpExpiry")
    if (!user) return NextResponse.json({ user: null })

    return NextResponse.json({ user: { id: user._id, username: user.username, email: user.email } })
  } catch {
    return NextResponse.json({ user: null })
  }
}

