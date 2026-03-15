import mongoose from "mongoose"

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/aivora"

let isConnected = false

export async function connectDB(): Promise<void> {
  if (isConnected) return

  try {
    await mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    })
    isConnected = true
    console.log("[DB] Connected to MongoDB:", MONGODB_URI)
  } catch (error) {
    console.error("[DB] Connection failed:", error)
    throw error
  }
}

