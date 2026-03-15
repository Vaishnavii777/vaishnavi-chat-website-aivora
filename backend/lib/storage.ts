interface Message {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

interface Conversation {
  id: string
  title: string
  messages: Message[]
  category: string
  createdAt: Date
  updatedAt: Date
}

const STORAGE_KEY = "neural_chat_conversations"
const API_KEY_STORAGE_KEY = "neural_chat_api_key"

// Load all conversations from localStorage
export function loadConversations(): Conversation[] {
  if (typeof window === "undefined") return []

  try {
    const data = localStorage.getItem(STORAGE_KEY)
    if (!data) return []

    const conversations = JSON.parse(data) as Conversation[]
    // Convert date strings back to Date objects
    return conversations.map((conv) => ({
      ...conv,
      category: conv.category || "general",
      createdAt: new Date(conv.createdAt),
      updatedAt: new Date(conv.updatedAt),
      messages: conv.messages.map((msg) => ({
        ...msg,
        timestamp: new Date(msg.timestamp),
      })),
    }))
  } catch (error) {
    console.error("Error loading conversations:", error)
    return []
  }
}

// Save conversations to localStorage
export function saveConversations(conversations: Conversation[]): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations))
  } catch (error) {
    console.error("Error saving conversations:", error)
  }
}

// Load API key from localStorage
export function loadApiKey(): string {
  if (typeof window === "undefined") return ""

  try {
    return localStorage.getItem(API_KEY_STORAGE_KEY) || ""
  } catch (error) {
    console.error("Error loading API key:", error)
    return ""
  }
}

// Save API key to localStorage
export function saveApiKey(key: string): void {
  if (typeof window === "undefined") return

  try {
    localStorage.setItem(API_KEY_STORAGE_KEY, key)
  } catch (error) {
    console.error("Error saving API key:", error)
  }
}

// Clear all data
export function clearAllData(): void {
  if (typeof window === "undefined") return

  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(API_KEY_STORAGE_KEY)
  } catch (error) {
    console.error("Error clearing data:", error)
  }
}

// Export types
export type { Conversation, Message }
