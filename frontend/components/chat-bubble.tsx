"use client"

import { useState } from "react"
import { Copy, Check } from "lucide-react"
import ReactMarkdown from "react-markdown"
import rehypeHighlight from "rehype-highlight"
import remarkGfm from "remark-gfm"
import "highlight.js/styles/github-dark.css"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface ChatBubbleProps {
  message: Message
  isStreaming?: boolean
}

export default function ChatBubble({ message, isStreaming = false }: ChatBubbleProps) {
  const [copied, setCopied] = useState(false)
  const isAssistant = message.role === "assistant"

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`flex gap-3 ${isAssistant ? "justify-start" : "justify-end"}`}>
      {/* Assistant avatar */}
      {isAssistant && (
        <div className="w-7 h-7 mt-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 text-sm text-cyan-400 font-bold">
          ✦
        </div>
      )}

      <div
        className={`text-sm ${
          isAssistant
            ? "flex-1 min-w-0"
            : "max-w-[75%] bg-gray-800 border border-gray-700 px-4 py-3 rounded-2xl rounded-tr-sm text-gray-100"
        }`}
      >
        {isAssistant ? (
          <div className="prose prose-invert prose-sm max-w-none" style={{ color: "#e2e8f0" }}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeHighlight]}
              key={message.id}
              components={{
                code({ node, inline, className, children, ...props }: any) {
                  return !inline ? (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  ) : (
                    <code className="bg-gray-800 border border-gray-700 px-1.5 py-0.5 rounded text-xs text-cyan-300" {...props}>
                      {children}
                    </code>
                  )
                },
                pre({ children }) {
                  return (
                    <div className="relative group my-3">
                      <div className="absolute right-2 top-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <button
                          onClick={() => {
                            const codeElement = children as any
                            const codeText = codeElement?.props?.children?.[0] || String(children)
                            navigator.clipboard.writeText(String(codeText))
                            setCopied(true)
                            setTimeout(() => setCopied(false), 2000)
                          }}
                          className="px-2 py-1 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs flex items-center gap-1"
                        >
                          {copied ? <Check size={11} /> : <Copy size={11} />}
                          {copied ? "Copied" : "Copy"}
                        </button>
                      </div>
                      <pre className="bg-gray-900 border border-gray-800 rounded-xl p-4 overflow-x-auto">{children}</pre>
                    </div>
                  )
                },
                p({ children }) {
                  return <p className="mb-3 leading-7 last:mb-0" style={{ color: "#e2e8f0" }}>{children}</p>
                },
                ul({ children }) {
                  return <ul className="mb-3 ml-5 list-disc space-y-1" style={{ color: "#e2e8f0" }}>{children}</ul>
                },
                ol({ children }) {
                  return <ol className="mb-3 ml-5 list-decimal space-y-1" style={{ color: "#e2e8f0" }}>{children}</ol>
                },
                li({ children }) {
                  return <li className="leading-7" style={{ color: "#e2e8f0" }}>{children}</li>
                },
                h1({ children }) {
                  return <h1 className="text-xl font-bold mb-3 mt-5 first:mt-0" style={{ color: "#ffffff" }}>{children}</h1>
                },
                h2({ children }) {
                  return <h2 className="text-base font-bold mb-2 mt-4 first:mt-0" style={{ color: "#ffffff" }}>{children}</h2>
                },
                h3({ children }) {
                  return <h3 className="text-sm font-bold mb-2 mt-3 first:mt-0" style={{ color: "#f1f5f9" }}>{children}</h3>
                },
                blockquote({ children }) {
                  return <blockquote className="border-l-4 border-cyan-700 pl-4 italic my-3" style={{ color: "#94a3b8" }}>{children}</blockquote>
                },
                strong({ children }) {
                  return <strong className="font-semibold" style={{ color: "#ffffff" }}>{children}</strong>
                },
                hr() {
                  return <hr className="my-4 border-t border-gray-700/60" />
                },
                table({ children }) {
                  return <div className="overflow-x-auto my-3"><table className="w-full border-collapse text-xs" style={{ backgroundColor: "transparent" }}>{children}</table></div>
                },
                th({ children }) {
                  return <th style={{ border: "1px solid #374151", backgroundColor: "#1f2937", padding: "8px 12px", textAlign: "left", fontWeight: 600, color: "#e2e8f0" }}>{children}</th>
                },
                td({ children }) {
                  return <td style={{ border: "1px solid #374151", backgroundColor: "#111827", padding: "8px 12px", color: "#cbd5e1" }}>{children}</td>
                },
              }}
            >
              {message.content || " "}
            </ReactMarkdown>
            {isStreaming && (
              <span className="inline-block ml-0.5 text-cyan-400 animate-pulse">▌</span>
            )}

            {/* Copy button below response */}
            {!isStreaming && message.content && (
              <button
                onClick={handleCopy}
                className="mt-3 flex items-center gap-1.5 text-gray-600 hover:text-gray-300 text-xs transition-colors"
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? "Copied" : "Copy"}
              </button>
            )}
          </div>
        ) : (
          <p className="leading-relaxed whitespace-pre-wrap">{message.content}</p>
        )}
      </div>
    </div>
  )
}
