# Aivora AI Companion

A modern AI chat application built with Next.js 16, React 19, and Gemini AI.

## ✨ Features

- 💬 Real-time AI chat with Google Gemini
- 🎨 Beautiful markdown rendering with syntax highlighting
- 📝 Code blocks with copy functionality
- 💾 Chat history saved locally
- 🌙 Dark mode UI
- ⚡ Fast streaming responses

## 🚀 Quick Start

### Prerequisites

- Node.js 24 LTS or higher
- A Gemini API key (free from Google)

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env.local` file:**
   ```bash
   cp .env.example .env.local
   ```

3. **Add your Gemini API key to `.env.local`:**
   ```
   GEMINI_API_KEY=your_actual_api_key_here
   NEXT_PUBLIC_STORAGE_TYPE=localStorage
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   ```
   http://localhost:3000
   ```

## 🔑 Getting a Gemini API Key

1. Go to [Google AI Studio](https://ai.google.dev/)
2. Click "Get API Key"
3. Create a new project or select existing
4. Copy your API key (starts with "AIza...")
5. Paste it in `.env.local`

## 📦 Tech Stack

- **Framework:** Next.js 16.0 with Turbopack
- **UI:** React 19, Tailwind CSS v4
- **AI:** Google Gemini 2.5 Flash
- **Markdown:** react-markdown with syntax highlighting
- **Icons:** Lucide React

## 🎯 Free Tier Limits

- 60 API calls per minute
- 1,500 calls per day
- If exceeded, enable billing or wait 24 hours

## 📝 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

## 🤝 Contributing

Feel free to fork and modify this project!

## 📄 License

MIT License - feel free to use this project however you'd like!

