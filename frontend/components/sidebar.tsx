"use client"

import { useState } from "react"
import { Plus, Trash2, MessageSquare, Sun, Moon, LogOut, User } from "lucide-react"

export const CATEGORIES = [
  { id: "all",        label: "All",          emoji: "💬" },
  { id: "general",    label: "General",      emoji: "🌐" },
  { id: "stocks",     label: "Stock Market", emoji: "📈" },
  { id: "health",     label: "Health",       emoji: "🏥" },
  { id: "sports",     label: "Sports",       emoji: "⚽" },
  { id: "politics",   label: "Politics",     emoji: "🏛️" },
  { id: "technology", label: "Technology",   emoji: "💻" },
]

interface Conversation {
  id: string
  title: string
  category: string
  messages: Array<{ role: string; content: string }>
  createdAt: Date
}

interface AuthUser {
  id: string
  username: string
  email: string
}

interface SidebarProps {
  conversations: Conversation[]
  currentId: string | null
  onSelectConversation: (id: string) => void
  onNewChat: () => void
  onDeleteConversation: (id: string) => void
  theme: "dark" | "light"
  onToggleTheme: () => void
  user: AuthUser | null
  onLogout: () => void
  onShowAuth: () => void
}

export default function Sidebar({
  conversations,
  currentId,
  onSelectConversation,
  onNewChat,
  onDeleteConversation,
  theme,
  onToggleTheme,
  user,
  onLogout,
  onShowAuth,
}: SidebarProps) {
  const [activeFilter, setActiveFilter] = useState("all")
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const filtered =
    activeFilter === "all"
      ? conversations
      : conversations.filter((c) => (c.category || "general") === activeFilter)

  const getCategoryEmoji = (catId: string) =>
    CATEGORIES.find((c) => c.id === catId)?.emoji ?? "💬"

  return (
    <div className="w-72 bg-gray-950 border-r border-gray-800 flex flex-col overflow-hidden">
      {/* Brand + New Chat */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-center gap-2 mb-4 px-1">
          <div className="w-7 h-7 rounded-lg bg-cyan-500 flex items-center justify-center">
            <MessageSquare size={14} className="text-black" />
          </div>
          <span className="text-white font-semibold text-base tracking-tight flex-1">Aivora</span>
          <button
            onClick={onToggleTheme}
            className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          >
            {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
        </div>
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-black rounded-xl px-4 py-2.5 font-semibold text-sm transition-colors"
        >
          <Plus size={16} />
          New Chat
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="px-3 pb-2">
        <p className="text-xs text-gray-500 px-1 mb-2 font-medium uppercase tracking-wide">Category</p>
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveFilter(cat.id)}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
                activeFilter === cat.id
                  ? "bg-cyan-500 text-black"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Divider */}
      <div className="mx-4 border-t border-gray-800 my-1" />

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-gray-600 text-sm">No chats yet</div>
        ) : (
          filtered.map((conv) => (
            <div
              key={conv.id}
              className="relative group"
              onMouseEnter={() => setHoveredId(conv.id)}
              onMouseLeave={() => setHoveredId(null)}
            >
              <button
                onClick={() => onSelectConversation(conv.id)}
                className={`w-full text-left px-3 py-2.5 rounded-xl transition-colors text-sm ${
                  currentId === conv.id
                    ? "bg-gray-800 text-white"
                    : "text-gray-400 hover:bg-gray-900 hover:text-gray-200"
                }`}
              >
                <div className="flex items-center gap-2 pr-6">
                  <span className="text-sm leading-none">{getCategoryEmoji(conv.category || "general")}</span>
                  <span className="font-medium truncate leading-tight">{conv.title}</span>
                </div>
                <div className="text-xs text-gray-600 mt-1 pl-6">
                  {new Date(conv.createdAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                </div>
              </button>

              {/* Delete button – appears on hover */}
              {hoveredId === conv.id && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDeleteConversation(conv.id)
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-800 transition-colors"
                  title="Delete chat"
                >
                  <Trash2 size={13} />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* User Footer */}
      <div className="border-t border-gray-800 p-3">
        {user ? (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0">
              <User size={13} className="text-cyan-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{user.username}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
            <button
              onClick={onLogout}
              title="Log out"
              className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-800 transition-colors"
            >
              <LogOut size={13} />
            </button>
          </div>
        ) : (
          <button
            onClick={onShowAuth}
            className="w-full flex items-center justify-center gap-2 border border-gray-700 hover:border-cyan-500/60 text-gray-400 hover:text-cyan-400 rounded-xl px-4 py-2 text-xs font-medium transition-colors"
          >
            <User size={13} />
            Sign in to save chats
          </button>
        )}
      </div>
    </div>
  )
}
