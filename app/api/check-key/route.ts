export async function GET() {
  const hasServerKey = !!process.env.GEMINI_API_KEY
  return Response.json({ hasServerKey })
}

