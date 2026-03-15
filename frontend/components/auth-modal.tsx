"use client"

import { useState } from "react"
import { X, Eye, EyeOff, MessageSquare } from "lucide-react"

type View = "login" | "signup" | "forgot" | "verify"

interface AuthUser {
  id: string
  username: string
  email: string
}

interface AuthModalProps {
  onSuccess: (user: AuthUser) => void
}

export default function AuthModal({ onSuccess }: AuthModalProps) {
  const [view, setView] = useState<View>("login")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [successMsg, setSuccessMsg] = useState("")
  const [showPw, setShowPw] = useState(false)

  // Form fields
  const [email, setEmail] = useState("")
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [otp, setOtp] = useState("")
  const [newPassword, setNewPassword] = useState("")

  const reset = () => { setError(""); setSuccessMsg("") }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); reset(); setLoading(true)
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      onSuccess(data.user)
    } catch { setError("Network error. Please try again.") }
    finally { setLoading(false) }
  }

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault(); reset(); setLoading(true)
    try {
      const res = await fetch("/api/auth/signup", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, email, password }) })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      onSuccess(data.user)
    } catch { setError("Network error. Please try again.") }
    finally { setLoading(false) }
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault(); reset(); setLoading(true)
    try {
      const res = await fetch("/api/auth/reset-password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setSuccessMsg(data.message)
      setView("verify")
    } catch { setError("Network error.") }
    finally { setLoading(false) }
  }

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault(); reset(); setLoading(true)
    try {
      const res = await fetch("/api/auth/verify-reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, otp, newPassword }) })
      const data = await res.json()
      if (!res.ok) { setError(data.error); return }
      setSuccessMsg(data.message)
      setTimeout(() => setView("login"), 1500)
    } catch { setError("Network error.") }
    finally { setLoading(false) }
  }

  const inputCls = "w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
  const btnCls = "w-full bg-cyan-500 hover:bg-cyan-400 text-black font-semibold py-2.5 rounded-xl text-sm transition-colors disabled:opacity-60"

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 w-full max-w-sm shadow-2xl">
        {/* Logo */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-10 h-10 rounded-xl bg-cyan-500 flex items-center justify-center mb-2">
            <MessageSquare size={18} className="text-black" />
          </div>
          <h1 className="text-lg font-bold text-white">Aivora</h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {view === "login" && "Sign in to your account"}
            {view === "signup" && "Create a new account"}
            {view === "forgot" && "Reset your password"}
            {view === "verify" && "Enter the code we sent"}
          </p>
        </div>

        {error && <p className="text-red-400 text-xs mb-3 text-center">{error}</p>}
        {successMsg && <p className="text-green-400 text-xs mb-3 text-center">{successMsg}</p>}

        {/* LOGIN */}
        {view === "login" && (
          <form onSubmit={handleLogin} className="space-y-3">
            <input className={inputCls} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
            <div className="relative">
              <input className={inputCls} type={showPw ? "text" : "password"} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <button className={btnCls} type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign In"}</button>
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <button type="button" onClick={() => { setView("forgot"); reset() }} className="hover:text-cyan-400 transition-colors">Forgot password?</button>
              <button type="button" onClick={() => { setView("signup"); reset() }} className="hover:text-cyan-400 transition-colors">Create account</button>
            </div>
          </form>
        )}

        {/* SIGNUP */}
        {view === "signup" && (
          <form onSubmit={handleSignup} className="space-y-3">
            <input className={inputCls} type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} required minLength={3} />
            <input className={inputCls} type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
            <div className="relative">
              <input className={inputCls} type={showPw ? "text" : "password"} placeholder="Password (min 6 chars)" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <button className={btnCls} type="submit" disabled={loading}>{loading ? "Creating account…" : "Create Account"}</button>
            <p className="text-xs text-gray-500 text-center">
              Already have an account?{" "}
              <button type="button" onClick={() => { setView("login"); reset() }} className="text-cyan-400 hover:text-cyan-300">Sign in</button>
            </p>
          </form>
        )}

        {/* FORGOT PASSWORD */}
        {view === "forgot" && (
          <form onSubmit={handleForgot} className="space-y-3">
            <input className={inputCls} type="email" placeholder="Your registered email" value={email} onChange={e => setEmail(e.target.value)} required />
            <button className={btnCls} type="submit" disabled={loading}>{loading ? "Sending code…" : "Send Reset Code"}</button>
            <p className="text-xs text-gray-500 text-center">
              <button type="button" onClick={() => { setView("login"); reset() }} className="text-cyan-400 hover:text-cyan-300">← Back to login</button>
            </p>
          </form>
        )}

        {/* VERIFY OTP + SET NEW PASSWORD */}
        {view === "verify" && (
          <form onSubmit={handleVerify} className="space-y-3">
            <input className={inputCls} type="text" placeholder="6-digit code from email" value={otp} onChange={e => setOtp(e.target.value)} required maxLength={6} />
            <div className="relative">
              <input className={inputCls} type={showPw ? "text" : "password"} placeholder="New password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
            <button className={btnCls} type="submit" disabled={loading}>{loading ? "Updating…" : "Update Password"}</button>
          </form>
        )}
      </div>
    </div>
  )
}

