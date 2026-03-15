import { NextRequest, NextResponse } from "next/server"
import nodemailer from "nodemailer"
import { connectDB } from "@/lib/db"
import User from "@/models/User"

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

export async function POST(req: NextRequest) {
  try {
    await connectDB()
    const { email } = await req.json()

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 })
    }

    const user = await User.findOne({ email: email.toLowerCase() })
    if (!user) {
      // Don't reveal if email exists
      return NextResponse.json({ message: "If that email is registered, a code has been sent." })
    }

    const otp = generateOtp()
    const expiry = new Date(Date.now() + 15 * 60 * 1000) // 15 minutes

    user.resetOtp = otp
    user.resetOtpExpiry = expiry
    await user.save()

    // Configure Gmail transporter using App Password
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    })

    await transporter.sendMail({
      from: `"Aivora AI" <${process.env.GMAIL_USER}>`,
      to: user.email,
      subject: "Your Aivora Password Reset Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #0f172a; color: #f8fafc; border-radius: 12px;">
          <h2 style="color: #06b6d4; margin-bottom: 8px;">🔐 Password Reset</h2>
          <p style="color: #94a3b8;">Hi <strong style="color: #f8fafc;">${user.username}</strong>,</p>
          <p style="color: #94a3b8;">Your one-time reset code is:</p>
          <div style="background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
            <span style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #06b6d4;">${otp}</span>
          </div>
          <p style="color: #64748b; font-size: 13px;">This code expires in 15 minutes. If you didn't request this, ignore this email.</p>
        </div>
      `,
    })

    return NextResponse.json({ message: "If that email is registered, a code has been sent." })
  } catch (error) {
    console.error("[Auth/ResetPassword]", error)
    return NextResponse.json({ error: "Failed to send reset code. Please try again." }, { status: 500 })
  }
}

