import { NextRequest } from 'next/server'
import { anthropic, CHAT_MODEL } from '@/lib/anthropic'
import { LANGUAGES } from '@/lib/languages'
import { LEVEL_DESCRIPTIONS } from '@/lib/levelDescriptions'
import type { IdeaRequest, IdeaResult } from '@/types'

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const body: IdeaRequest = await req.json()
  const { conversationHistory, partner, targetLanguage, lastAIMessage } = body

  const langName = LANGUAGES[targetLanguage].name
  const levelDesc = LEVEL_DESCRIPTIONS[partner.level]

  const historyText = conversationHistory
    .slice(-6)
    .map((m) => `${m.role === 'assistant' ? partner.name : 'User'}: ${m.content}`)
    .join('\n')

  const message = await anthropic.messages.create({
    model: CHAT_MODEL,
    max_tokens: 256,
    messages: [
      {
        role: 'user',
        content: `You are helping someone practice ${langName} conversation.

Recent conversation:
${historyText}

${partner.name} from ${partner.country} just said: "${lastAIMessage}"

Generate ONE natural, appropriate response the learner could say, at ${levelDesc} level.

Return ONLY a JSON object (no markdown, no code fences):
{"suggestion": "<the response in ${langName}>", "meaning": "<brief English explanation of what it means>"}`,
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
    // Fallback: try to extract JSON from the string
    const match = jsonStr.match(/\{[\s\S]*\}/)
    if (match) {
      try {
        const result: IdeaResult = JSON.parse(match[0])
        return new Response(JSON.stringify(result), {
          headers: { 'Content-Type': 'application/json' },
        })
      } catch {
        // ignore
      }
    }
    return new Response(JSON.stringify({ error: 'Failed to parse idea' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
