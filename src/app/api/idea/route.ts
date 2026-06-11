import { NextRequest } from 'next/server'
import { anthropic, CHAT_MODEL } from '@/lib/anthropic'
import { LANGUAGES } from '@/lib/languages'
import type { IdeaRequest, IdeaResult, Level } from '@/types'

const LENGTH_INSTRUCTION: Record<Level, string> = {
  low:    'Write ONLY 1 very short sentence (5–8 words max). Simple words only.',
  medium: 'Write 1–2 natural conversational sentences.',
  high:   'Write 2–3 sentences with complex grammar and rich vocabulary.',
}

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const body: IdeaRequest = await req.json()
    const { conversationHistory, partner, targetLanguage, lastAIMessage, uiLanguage } = body

    const langName = LANGUAGES[targetLanguage].name
    const uiLangName = LANGUAGES[uiLanguage].name
    const lengthInstruction = LENGTH_INSTRUCTION[partner.level]

    const historyText = conversationHistory
      .slice(-6)
      .map((m) => `${m.role === 'assistant' ? partner.name : 'User'}: ${m.content}`)
      .join('\n')

    const message = await anthropic.messages.create({
      model: CHAT_MODEL,
      max_tokens: 300,
      messages: [
        {
          role: 'user',
          content: `You are helping someone practice ${langName} conversation.

Recent conversation:
${historyText}

${partner.name} from ${partner.country} just said: "${lastAIMessage}"

Generate ONE appropriate response the learner could say.
Length rule: ${lengthInstruction}

Return ONLY a JSON object (no markdown, no code fences):
{"suggestion": "<the response in ${langName}>", "meaning": "<brief explanation in ${uiLangName} of what it means and why it fits>"}`,
        },
      ],
    })

    const raw = message.content[0].type === 'text' ? message.content[0].text : ''
    const jsonStr = raw.replace(/```json?\n?/g, '').replace(/```/g, '').trim()

    try {
      const result: IdeaResult = JSON.parse(jsonStr)
      return new Response(JSON.stringify(result), {
        headers: { 'Content-Type': 'application/json' },
      })
    } catch {
      const match = jsonStr.match(/\{[\s\S]*\}/)
      if (match) {
        try {
          const result: IdeaResult = JSON.parse(match[0])
          return new Response(JSON.stringify(result), {
            headers: { 'Content-Type': 'application/json' },
          })
        } catch {
          // fall through
        }
      }
      return new Response(JSON.stringify({ error: 'Failed to parse idea' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[idea] error:', msg)
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
