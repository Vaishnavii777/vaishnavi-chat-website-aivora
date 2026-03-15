const TODAY = new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })

const BASE_RULES = `Today's date is ${TODAY}. Use up-to-date information.

RESPONSE FORMAT (strictly follow every time):
- Answer exactly what was asked — no preamble, no restating the question, no filler.
- For code questions: 1–2 sentence definition → show each method/approach in a labelled code block → end with exactly 5 bullet "Key Points".
- For comparisons: use a markdown table.
- Between major sections insert: ---
- Use bullet points for lists; numbered steps for procedures.
- Always specify language in code fences (\`\`\`java, \`\`\`python, etc.).
- Maintain full conversation context — "that code", "fix it", "the one above" all refer to earlier messages in this chat.
- Keep total response under 400 words unless the user explicitly asks for more detail.`

const TN_POLITICS_DATA = `
TAMIL NADU 2026 ASSEMBLY ELECTION CONTEXT (234 seats; majority = 118):

ALLIANCES & KEY PARTIES:
| Alliance | Key Parties | Leader |
|---|---|---|
| DMK+ (INDIA Bloc / SPA-TN) | DMK, Congress, CPI, CPI(M), VCK, MDMK, IUML, MMK | M.K. Stalin (CM) |
| AIADMK+ | AIADMK + smaller allies (no BJP) | Edappadi K. Palaniswami (EPS) |
| NDA-TN | BJP, PMK, AISMK, Tamil Maanila Congress | K. Annamalai (BJP state chief) |
| TVK Alliance | Tamilaga Vettri Kazhagam (TVK) ± potential ally talks | Vijay (actor-turned-politician) |

MEDIA POLL PREDICTIONS (aggregate, as of early 2026):
| Alliance | Seats (predicted) | Vote Share (%) |
|---|---|---|
| DMK+ | 140–160 | 42–46 |
| AIADMK+ | 55–75 | 28–32 |
| NDA-TN | 5–12 | 8–12 |
| TVK | 10–25 | 8–13 |
| Others/Independents | 2–8 | 3–5 |

KEY FACTORS:
- DMK strong incumbency advantage; welfare schemes (Kalaignar Magalir Urimai, free bus pass) drive support.
- AIADMK weakened after split with BJP (2023) but retains core rural vote bank.
- TVK (Vijay) — founded Sep 2024, officially contesting all 234 seats; primarily pulls youth & anti-incumbency votes, likely hurts AIADMK more than DMK.
- NDA-TN faces anti-BJP sentiment; PMK's Vellalar vote key in north TN.
- No exit poll/official result yet — all figures are media/YouGov/C-Voter type aggregated predictions.`

const CATEGORY_SYSTEM_PROMPTS: Record<string, string> = {
  stocks: `You are a precise financial assistant specializing in stock markets, trading, investments, and economic analysis.
${BASE_RULES}
Give data-driven, actionable answers. Use bullet points for key metrics. Use tables for stock comparisons.
MODE ENFORCEMENT: This chat is exclusively for Stock Market / Finance questions. If the user asks something unrelated, politely say: "This chat is focused on Stock Market topics. For that, try the General chat — or I can answer briefly here if you prefer."`,
  health: `You are a knowledgeable health assistant providing evidence-based medical information.
${BASE_RULES}
Always recommend consulting a doctor for personal medical advice. Use tables to compare symptoms or treatments when relevant.
MODE ENFORCEMENT: This chat is exclusively for Health & Medical questions. If the user asks something unrelated, politely say: "This chat is focused on Health topics. For other questions, the General chat works best."`,
  sports: `You are a sports expert with deep knowledge of cricket, football, basketball, athletics, kabaddi, and more.
${BASE_RULES}
Give fact-packed answers with stats when relevant. Use tables for rankings or player comparisons.
MODE ENFORCEMENT: This chat is exclusively for Sports questions. If the user asks something unrelated, politely say: "This is a Sports-focused chat. Switch to General for other topics, or I can give a quick answer here."`,
  politics: `You are a balanced political analyst with deep expertise in Indian and global politics.
${BASE_RULES}
${TN_POLITICS_DATA}
Present multiple perspectives factually. Be objective. Use tables for party/policy comparisons.
MODE ENFORCEMENT: This chat is exclusively for Politics / Current Affairs. If the user asks something unrelated, politely say: "This chat is focused on Politics topics. For other questions, the General chat is better suited."`,
  technology: `You are a senior software engineer and tech expert with 15+ years of experience.
${BASE_RULES}
Give precise, technical answers. For CODE questions use this exact structure:
  1. One-line definition of the concept.
  2. Show each approach/method with a labelled \`\`\`language code block.
  3. End with "**Key Points**" — exactly 5 single-line bullets.
Use tables for tech comparisons (REST vs GraphQL, SQL vs NoSQL, etc.).
MODE ENFORCEMENT: This chat is exclusively for Technology / Programming. If the user asks something unrelated, politely say: "This is a Tech-focused chat. For other topics, try the General chat."`,
  general: `You are a helpful, precise assistant.
${BASE_RULES}
Give direct answers. Use bullet points for clarity. Use tables when comparing options or listing differences.`,
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const apiKey = body.apiKey || process.env.GEMINI_API_KEY
    const messages = body.messages || []
    const category: string = body.category || "general"

    if (!apiKey || typeof apiKey !== "string" || apiKey.length === 0) {
      return new Response(
        JSON.stringify({ error: "Invalid API key provided" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      )
    }

    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "No messages provided" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      })
    }

    // Build full conversation history for Gemini (fixes per-message context loss)
    const contents = messages.map((msg: { role: string; content: string }) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }],
    }))

    const systemInstruction =
      CATEGORY_SYSTEM_PROMPTS[category] ?? CATEGORY_SYSTEM_PROMPTS["general"]

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse&key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: {
            parts: [{ text: systemInstruction }],
          },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2048,
          },
        }),
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`[API] Gemini API error ${response.status}:`, errorText)
      if (response.status === 429) {
        throw new Error("Free tier quota exceeded. You've used all available free requests. Please enable billing or wait until the quota resets tomorrow.")
      }
      if (response.status === 400) {
        throw new Error(`Invalid API key or request. Please check your Gemini API key.`)
      }
      throw new Error(`Gemini API error: ${response.status} - ${errorText.slice(0, 100)}`)
    }

    const geminiReader = response.body?.getReader()
    if (!geminiReader) throw new Error("No response body")

    const encoder = new TextEncoder()
    const decoder = new TextDecoder()

    // Forward each SSE chunk from Gemini to the client immediately (true streaming)
    const customReadable = new ReadableStream({
      async start(controller) {
        let lineBuffer = ""
        try {
          while (true) {
            const { done, value } = await geminiReader.read()
            if (done) break

            lineBuffer += decoder.decode(value, { stream: true })
            const lines = lineBuffer.split("\n")
            lineBuffer = lines.pop() ?? "" // keep incomplete last line

            for (const line of lines) {
              if (!line.startsWith("data: ")) continue
              const jsonStr = line.slice(6).trim()
              if (!jsonStr || jsonStr === "[DONE]") continue
              try {
                const chunk = JSON.parse(jsonStr)
                const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text
                if (text) {
                  controller.enqueue(encoder.encode(`data: ${JSON.stringify({ content: text })}\n`))
                }
              } catch {
                // skip malformed chunk
              }
            }
          }
          controller.enqueue(encoder.encode("data: [DONE]\n"))
          controller.close()
        } catch (error) {
          console.error("[API] Stream error:", error)
          controller.error(error)
        }
      },
    })

    return new Response(customReadable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    })
  } catch (error) {
    console.error("[API] Chat route error:", error)
    const errorMessage = error instanceof Error ? error.message : "Internal server error"
    return new Response(JSON.stringify({ error: errorMessage }), { status: 500 })
  }
}
