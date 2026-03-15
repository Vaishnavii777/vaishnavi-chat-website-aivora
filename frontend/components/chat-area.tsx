"use client"

import { useEffect, useRef } from "react"
import ChatBubble from "./chat-bubble"
import { CATEGORIES } from "./sidebar"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface ChatAreaProps {
  messages: Message[]
  isLoading: boolean
  isEmpty: boolean
  currentCategory: string
  onCategorySelect: (category: string) => void
  onSendPrompt: (prompt: string) => void
  streamingMessageId?: string | null
}

const CATEGORY_STARTERS: Record<string, string[]> = {
  stocks:     ["What are today's top movers?", "Best dividend stocks for 2026?", "How does inflation affect markets?"],
  health:     ["How do I improve sleep quality?", "What are symptoms of vitamin D deficiency?", "Best foods for heart health?"],
  sports:     ["IPL 2026 predictions?", "Who are the best NBA players this season?", "How to improve marathon timing?"],
  politics:   ["What's happening in the 2026 TN elections?", "How does coalition government work?", "What is electoral bond controversy?"],
  technology: ["Write a Java Spring Boot REST API", "Explain microservices vs monolith", "Best practices for React performance?"],
  general:    ["Explain quantum computing simply", "How to learn a new skill fast?", "Write a short poem about AI"],
}

export default function ChatArea({ messages, isLoading, isEmpty, currentCategory, onCategorySelect, onSendPrompt, streamingMessageId }: ChatAreaProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isLoading])

  const activeCat = CATEGORIES.find((c) => c.id === currentCategory) ?? CATEGORIES[1]

  return (
    <div className="flex-1 overflow-hidden flex flex-col">
      {/* Header */}
      {!isEmpty && (
        <div className="border-b border-gray-800 px-6 py-3 flex items-center gap-2">
          <span className="text-lg">{activeCat.emoji}</span>
          <div>
            <h1 className="text-sm font-semibold text-white leading-tight">{activeCat.label}</h1>
            <p className="text-xs text-gray-500">Aivora AI · Context-aware</p>
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto scroll-smooth">
        {isEmpty ? (
          <div className="h-full flex flex-col items-center justify-center px-8 py-12">
            {/* Brand */}
            <div className="mb-3 w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
              <span className="text-2xl">✦</span>
            </div>
            <h2 className="text-2xl font-bold text-white mb-1">What can I help with?</h2>
            <p className="text-gray-500 text-sm mb-8">Choose a category to get focused, expert answers.</p>

            {/* Category Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 w-full max-w-2xl mb-8">
              {CATEGORIES.filter((c) => c.id !== "all").map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => onCategorySelect(cat.id)}
                  className={`flex flex-col items-start gap-1 p-4 rounded-2xl border transition-all text-left ${
                    currentCategory === cat.id
                      ? "bg-cyan-500/10 border-cyan-500/40 text-white"
                      : "bg-gray-900 border-gray-800 text-gray-300 hover:bg-gray-800 hover:border-gray-700"
                  }`}
                >
                  <span className="text-2xl">{cat.emoji}</span>
                  <span className="font-semibold text-sm">{cat.label}</span>
                </button>
              ))}
            </div>

            {/* Starter prompts for selected category */}
            <div className="w-full max-w-2xl">
              <p className="text-xs text-gray-600 mb-2 uppercase tracking-wide font-medium">Try asking…</p>
              <div className="flex flex-col gap-2">
                {(CATEGORY_STARTERS[currentCategory] ?? CATEGORY_STARTERS["general"]).map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => onSendPrompt(prompt)}
                    className="text-left text-sm text-gray-400 hover:text-white bg-gray-900 hover:bg-gray-800 border border-gray-800 px-4 py-2.5 rounded-xl transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="px-6 py-6 space-y-6 max-w-4xl mx-auto w-full">
            {messages.map((message) => (
              <ChatBubble
                key={message.id}
                message={message}
                isStreaming={message.id === streamingMessageId}
              />
            ))}
          </div>
        )}

        {/* Loading dots — only show while waiting for the first chunk */}
        {isLoading && !streamingMessageId && (
          <div className="px-6 max-w-4xl mx-auto w-full pb-4">
            <div className="flex gap-3 items-start">
              <div className="w-7 h-7 mt-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 text-xs text-cyan-400 font-bold">
                ✦
              </div>
              <div className="flex gap-1 px-4 py-3 rounded-2xl bg-gray-900 border border-gray-800 items-center">
                <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: "0s" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: "0.18s" }} />
                <div className="w-1.5 h-1.5 rounded-full bg-gray-500 animate-bounce" style={{ animationDelay: "0.36s" }} />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
