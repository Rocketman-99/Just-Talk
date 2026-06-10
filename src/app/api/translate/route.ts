import { NextRequest } from 'next/server'
import { anthropic, CHAT_MODEL } from '@/lib/anthropic'
import { LANGUAGES } from '@/lib/languages'
import type { TranslateRequest } from '@/types'

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const body: TranslateRequest = await req.json()
    const { text, fromLanguage, toLanguage } = body

    if (!text.trim()) {
      return new Response(JSON.stringify({ translated: '' }), {
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const fromLang = LANGUAGES[fromLanguage].name
    const toLang = LANGUAGES[toLanguage].name

    const message = await anthropic.messages.create({
      model: CHAT_MODEL,
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: `Translate the following ${fromLang} text to ${toLang}. Return ONLY the translation with no explanations or extra text.\n\nText: "${text}"`,
        },
      ],
    })

    const translated =
      message.content[0].type === 'text' ? message.content[0].text.trim() : ''

    return new Response(JSON.stringify({ translated }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[translate] 오류:', msg)
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
