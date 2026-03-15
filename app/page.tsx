"use client"

import { useState, useRef, useEffect } from "react"
import Sidebar from "@/components/sidebar"
import ChatArea from "@/components/chat-area"
import InputArea from "@/components/input-area"
import AuthModal from "@/components/auth-modal"
import { loadConversations, saveConversations, loadApiKey, saveApiKey, type Conversation, type Message } from "@/lib/storage"

interface AuthUser {
  id: string
  username: string
  email: string
}

export default function Home() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [apiKey, setApiKey] = useState("")
  const [showApiKeyInput, setShowApiKeyInput] = useState(false)
  const [isInitialized, setIsInitialized] = useState(false)
  const [currentCategory, setCurrentCategory] = useState("general")
  const [theme, setTheme] = useState<"dark" | "light">("dark")
  const [streamingMessageId, setStreamingMessageId] = useState<string | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const abortControllerRef = useRef<AbortController | null>(null)

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"))
  }

  const handleStop = () => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    setIsLoading(false)
    setStreamingMessageId(null)
  }

  const handleAuthSuccess = (authUser: AuthUser) => {
    setUser(authUser)
    setShowAuthModal(false)
  }

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } catch { /* ignore */ }
    setUser(null)
  }

  // Initialize from localStorage and check server API key + session
  useEffect(() => {
    const initializeApp = async () => {
      // Check if user is already logged in
      try {
        const sessionRes = await fetch("/api/auth/me")
        const sessionData = await sessionRes.json()
        if (sessionData.user) setUser(sessionData.user)
      } catch { /* ignore */ }

      // First check if server has an API key
      try {
        const response = await fetch("/api/check-key")
        const { hasServerKey } = await response.json()

        if (hasServerKey) {
          console.log("[v0] Server has API key configured")
          setApiKey("server-configured")
          setShowApiKeyInput(false)
        } else {
          // Check localStorage for user's API key
          const savedApiKey = loadApiKey()
          console.log("[v0] Loading saved API key:", savedApiKey.slice(0, 10) + "...")
          console.log("[v0] Key starts with AIza?", savedApiKey.startsWith("AIza"))

          // Only use the API key if it's a valid Gemini key
          if (savedApiKey && savedApiKey.startsWith("AIza")) {
            setApiKey(savedApiKey)
            setShowApiKeyInput(false)
          } else {
            // Clear invalid API key
            if (savedApiKey && !savedApiKey.startsWith("AIza")) {
              console.log("[v0] Invalid API key found, clearing it:", savedApiKey)
              localStorage.removeItem("neural_chat_api_key")
            }
            setShowApiKeyInput(true)
          }
        }
      } catch (error) {
        console.error("[v0] Error checking server API key:", error)
        // Fallback to localStorage check
        const savedApiKey = loadApiKey()
        if (savedApiKey && savedApiKey.startsWith("AIza")) {
          setApiKey(savedApiKey)
          setShowApiKeyInput(false)
        } else {
          setShowApiKeyInput(true)
        }
      }

      const savedConversations = loadConversations()
      if (savedConversations.length > 0) {
        setConversations(savedConversations)
        setCurrentConversationId(savedConversations[0].id)
        setMessages(savedConversations[0].messages)
      }

      setIsInitialized(true)
    }

    initializeApp()
  }, [])

  const createNewChat = (category = "general") => {
    const newId = `conv-${Date.now()}`
    const newConversation: Conversation = {
      id: newId,
      title: "New Conversation",
      messages: [],
      category,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
    const updatedConversations = [newConversation, ...conversations]
    setConversations(updatedConversations)
    saveConversations(updatedConversations)
    setCurrentConversationId(newId)
    setCurrentCategory(category)
    setMessages([])
  }

  const deleteConversation = (id: string) => {
    const updatedConversations = conversations.filter((c) => c.id !== id)
    setConversations(updatedConversations)
    saveConversations(updatedConversations)
    if (currentConversationId === id) {
      const next = updatedConversations[0]
      if (next) {
        setCurrentConversationId(next.id)
        setMessages(next.messages)
        setCurrentCategory(next.category || "general")
      } else {
        setCurrentConversationId(null)
        setMessages([])
        setCurrentCategory("general")
      }
    }
  }

  const loadConversation = (id: string) => {
    setCurrentConversationId(id)
    const conv = conversations.find((c) => c.id === id)
    setMessages(conv?.messages || [])
    setCurrentCategory(conv?.category || "general")
  }

  const handleSetApiKey = (key: string) => {
    const trimmedKey = key.trim()
    if (trimmedKey && trimmedKey.startsWith("AIza")) {
      console.log("[v0] API key set successfully")
      setApiKey(trimmedKey)
      setShowApiKeyInput(false)
      saveApiKey(trimmedKey)
    } else {
      console.log("[v0] Invalid API key format. Must start with 'AIza'")
      alert("Invalid API key. Gemini API keys start with 'AIza'")
    }
  }

  const handleSendMessage = async (content: string) => {
    if (!apiKey) {
      setShowApiKeyInput(true)
      return
    }

    let convId = currentConversationId
    if (!convId) {
      const newId = `conv-${Date.now()}`
      const newConversation: Conversation = {
        id: newId,
        title: "New Conversation",
        messages: [],
        category: currentCategory,
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      const updatedConversations = [newConversation, ...conversations]
      setConversations(updatedConversations)
      setCurrentConversationId(newId)
      convId = newId
    }

    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content,
      timestamp: new Date(),
    }

    const updatedMessages = [...messages, userMessage]
    setMessages(updatedMessages)
    setIsLoading(true)

    try {
      const controller = new AbortController()
      abortControllerRef.current = controller

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          apiKey: apiKey === "server-configured" ? undefined : apiKey,
          category: currentCategory,
        }),
        signal: controller.signal,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        const errorMessage = errorData.error || `API error: ${response.status}`
        throw new Error(errorMessage)
      }

      const reader = response.body?.getReader()
      if (!reader) throw new Error("No response body")

      // Create a placeholder message immediately so stop button stays visible
      const placeholderId = `msg-${Date.now() + 1}`
      const placeholder: Message = {
        id: placeholderId,
        role: "assistant",
        content: "",
        timestamp: new Date(),
      }
      setMessages([...updatedMessages, placeholder])
      setStreamingMessageId(placeholderId)

      let assistantContent = ""
      const decoder = new TextDecoder()
      let lineBuffer = ""

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        lineBuffer += decoder.decode(value, { stream: true })
        const lines = lineBuffer.split("\n")
        lineBuffer = lines.pop() ?? ""

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue
          const jsonStr = line.slice(6).trim()
          if (!jsonStr || jsonStr === "[DONE]") continue
          try {
            const data = JSON.parse(jsonStr)
            if (data.content) {
              assistantContent += data.content
              // Update message content incrementally
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === placeholderId ? { ...m, content: assistantContent } : m
                )
              )
            }
          } catch {
            // skip malformed chunk
          }
        }
      }

      setStreamingMessageId(null)

      // Ensure final content is saved (in case of any race)
      const finalContent = assistantContent || "No response received from API"
      setMessages((prev) =>
        prev.map((m) =>
          m.id === placeholderId ? { ...m, content: finalContent } : m
        )
      )

      const finalMessages = [...updatedMessages, { id: placeholderId, role: "assistant" as const, content: finalContent, timestamp: new Date() }]

      // Update conversation in state and storage
      let updatedConversations = conversations.map((conv) =>
        conv.id === convId
          ? {
              ...conv,
              messages: finalMessages,
              title: finalMessages[0]?.content.slice(0, 50) || "New Conversation",
              updatedAt: new Date(),
            }
          : conv
      )

      // If conversation doesn't exist yet, add it
      if (!updatedConversations.find(c => c.id === convId)) {
        const newConv: Conversation = {
          id: convId!,
          title: finalMessages[0]?.content.slice(0, 50) || "New Conversation",
          messages: finalMessages,
          category: currentCategory,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        updatedConversations = [newConv, ...updatedConversations]
      }

      setConversations(updatedConversations)
      saveConversations(updatedConversations)
    } catch (error) {
      console.error("[v0] Chat error:", error)
      const errorMessage: Message = {
        id: `msg-${Date.now() + 1}`,
        role: "assistant",
        content: error instanceof Error ? `Error: ${error.message}` : "Sorry, I encountered an error. Please check your API key and try again.",
        timestamp: new Date(),
      }
      const finalMessages = [...updatedMessages, errorMessage]
      setMessages(finalMessages)

      let updatedConversations = conversations.map((conv) =>
        conv.id === convId ? { ...conv, messages: finalMessages, updatedAt: new Date() } : conv
      )

      // If conversation doesn't exist yet, add it
      if (!updatedConversations.find(c => c.id === convId)) {
        const newConv: Conversation = {
          id: convId!,
          title: finalMessages[0]?.content.slice(0, 50) || "New Conversation",
          messages: finalMessages,
          category: currentCategory,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
        updatedConversations = [newConv, ...updatedConversations]
      }

      setConversations(updatedConversations)
      saveConversations(updatedConversations)
    } finally {
      setIsLoading(false)
      setStreamingMessageId(null)
    }
  }

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center h-screen bg-black">
        <div className="text-gray-400">Loading...</div>
      </div>
    )
  }

  return (
    <div className={`flex h-screen bg-gray-950 text-gray-100 ${theme === "light" ? "light-mode" : ""}`}>
      {/* Auth Modal */}
      {showAuthModal && <AuthModal onSuccess={handleAuthSuccess} />}

      {/* Sidebar */}
      <Sidebar
        conversations={conversations}
        currentId={currentConversationId}
        onSelectConversation={loadConversation}
        onNewChat={createNewChat}
        onDeleteConversation={deleteConversation}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        user={user}
        onLogout={handleLogout}
        onShowAuth={() => setShowAuthModal(true)}
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col overflow-hidden border-l border-gray-800 bg-gray-950">
        {showApiKeyInput ? (
          <div className="flex items-center justify-center h-full">
            <div className="bg-gray-900 rounded-lg p-8 max-w-md w-full mx-4">
              <h2 className="text-xl font-semibold mb-4">Enter Gemini API Key</h2>
              <p className="text-sm text-gray-400 mb-4">Get your free API key from console.cloud.google.com</p>
              <input
                ref={inputRef}
                type="password"
                placeholder="AIza..."
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 mb-4"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSetApiKey(inputRef.current?.value || "")
                  }
                }}
                defaultValue=""
              />
              <button
                onClick={() => {
                  handleSetApiKey(inputRef.current?.value || "")
                }}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-black px-4 py-2 rounded-xl font-semibold transition"
              >
                Set API Key
              </button>
              <p className="text-xs text-gray-500 mt-4 text-center">
                Your key is stored locally on your device only.
              </p>
            </div>
          </div>
        ) : (
          <>
            <ChatArea
              messages={messages}
              isLoading={isLoading}
              isEmpty={messages.length === 0}
              currentCategory={currentCategory}
              onCategorySelect={(cat) => setCurrentCategory(cat)}
              onSendPrompt={handleSendMessage}
              streamingMessageId={streamingMessageId}
            />
            <InputArea onSendMessage={handleSendMessage} isLoading={isLoading} onStop={handleStop} />
          </>
        )}
      </div>
    </div>
  )
}
