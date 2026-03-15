"use client"

import type React from "react"
import { useState, useRef } from "react"
import { ArrowUp, Square } from "lucide-react"

interface InputAreaProps {
  onSendMessage: (message: string) => void
  isLoading: boolean
  onStop: () => void
}

export default function InputArea({ onSendMessage, isLoading, onStop }: InputAreaProps) {
  const [input, setInput] = useState("")
  const inputRef = useRef<HTMLTextAreaElement>(null)

  const handleSend = () => {
    if (input.trim() && !isLoading) {
      onSendMessage(input)
      setInput("")
      if (inputRef.current) {
        inputRef.current.style.height = "auto"
      }
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value)
    if (inputRef.current) {
      inputRef.current.style.height = "auto"
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`
    }
  }

  return (
    <div className="border-t border-gray-800 bg-gray-950 px-6 py-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex gap-2 items-end bg-gray-900 border border-gray-700 rounded-2xl px-4 py-3 focus-within:border-cyan-700/50 transition-colors">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyPress}
            disabled={isLoading}
            placeholder="Ask anything… (Shift+Enter for new line)"
            className="flex-1 bg-transparent text-white placeholder-gray-500 text-sm resize-none focus:outline-none max-h-36 disabled:opacity-50 leading-6"
            rows={1}
          />
          {isLoading ? (
            <button
              onClick={onStop}
              className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-colors bg-red-500/20 hover:bg-red-500/40 text-red-400 border border-red-500/30"
              title="Stop generating"
            >
              <Square size={14} fill="currentColor" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!input.trim()}
              className={`flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${
                input.trim()
                  ? "bg-cyan-500 hover:bg-cyan-400 text-black"
                  : "bg-gray-800 text-gray-600 cursor-not-allowed"
              }`}
            >
              <ArrowUp size={16} />
            </button>
          )}
        </div>
        <p className="text-xs text-gray-600 mt-2 text-center">
          Aivora may make mistakes. Verify important information.
        </p>
      </div>
    </div>
  )
}
