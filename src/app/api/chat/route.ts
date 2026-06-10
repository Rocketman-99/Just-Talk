import { NextRequest } from 'next/server'
import { anthropic, CHAT_MODEL } from '@/lib/anthropic'
import { buildSystemPrompt } from '@/lib/systemPrompt'
import type { ChatRequest } from '@/types'

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return new Response(JSON.stringify({ error: 'ANTHROPIC_API_KEY not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const body: ChatRequest = await req.json()
  const { messages, partner, targetLanguage } = body

  const systemPrompt = buildSystemPrompt(partner, targetLanguage)

  // Keep last 20 messages to control cost
  const trimmedMessages = messages.slice(-20)

  const stream = anthropic.messages.stream({
    model: CHAT_MODEL,
    max_tokens: 1024,
    system: systemPrompt,
    messages: trimmedMessages,
  })

  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            const data = JSON.stringify({ text: chunk.delta.text })
            controller.enqueue(new TextEncoder().encode(`data: ${data}\n\n`))
          }
        }
        controller.enqueue(new TextEncoder().encode('data: [DONE]\n\n'))
        controller.close()
      } catch (err) {
        const error = err instanceof Error ? err.message : 'Unknown error'
        controller.enqueue(
          new TextEncoder().encode(`data: ${JSON.stringify({ error })}\n\n`)
        )
        controller.close()
      }
    },
  })

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
