# Neural Chat - Setup Guide

## Quick Start

### Step 1: Get a Gemini API Key
1. Visit https://ai.google.dev/
2. Click **"Get API Key"**
3. Create a new Google Cloud project (or use existing)
4. Enable the Generative AI API
5. Generate an API key
6. Copy the key (starts with `AIza`)

### Step 2: Configure .env.local
Create a `.env.local` file in your project root with:

```
GEMINI_API_KEY=your_api_key_here_starting_with_AIza
NEXT_PUBLIC_STORAGE_TYPE=localStorage
```

Replace `your_api_key_here_starting_with_AIza` with your actual key.

### Step 3: Run the App
```bash
npm install
npm run dev
```

Visit `http://localhost:3000`

---

## Features

✅ **Chat with Gemini AI** - Real-time streaming responses  
✅ **Chat History** - All conversations auto-save to browser  
✅ **Sidebar Navigation** - Switch between current and previous chats  
✅ **New Chat** - Click "New Chat" button to start fresh conversation  
✅ **Auto-save** - Messages automatically persist in localStorage  

---

## Troubleshooting

### Error: "Free tier quota exceeded"
- Your API key has hit the free tier limit (1,500 requests/day)
- **Solution**: Enable billing in Google Cloud Console
- The quota resets every 24 hours if using free tier only

### Error: "Invalid API key"
- API key doesn't start with "AIza"
- Check that you copied the key correctly
- Regenerate a new key if needed

### Conversations not showing in sidebar?
- Check browser console (F12) for errors
- Refresh the page
- Clear browser cache and reload

### Messages not being saved?
- Make sure localStorage is enabled in browser
- Check that `NEXT_PUBLIC_STORAGE_TYPE=localStorage` in .env.local

---

## API Endpoints

### POST /api/chat
Handles chat requests and streams responses from Gemini API

**Request Body:**
```json
{
  "messages": [
    { "role": "user", "content": "Hello!" }
  ],
  "apiKey": "your_api_key"
}
```

**Response:**
Server-Sent Events (SSE) stream with format:
```
data: {"content": "Response text..."}
```

---

## Storage

- **Chat History**: Saved in browser's localStorage
- **API Key**: Saved in browser's localStorage (encrypted recommended for production)
- **No database required**: Everything works offline after first load

---

## Environment Variables

| Variable | Required | Purpose |
|----------|----------|---------|
| `GEMINI_API_KEY` | No | Backend API key (keeps key server-only) |
| `NEXT_PUBLIC_STORAGE_TYPE` | Yes | Storage type for chat history |

If `GEMINI_API_KEY` is set in `.env.local`, users won't see the API key input dialog.  
If empty, users enter their own key in the app.

---

## Free Tier Limits

- **60 requests per minute**
- **1,500 requests per day**
- Resets every 24 hours

For higher limits, enable billing in Google Cloud Console.

---

## Support

For API key issues: https://ai.google.dev/  
For quota errors: https://ai.dev/rate-limit  
For documentation: https://cloud.google.com/vertex-ai/generative-ai/docs
