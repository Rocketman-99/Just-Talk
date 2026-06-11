import { NextRequest } from 'next/server'
import { getVoiceConfig } from '@/lib/googleTTS'
import type { Language, Gender } from '@/types'

export async function POST(req: NextRequest) {
  const key = process.env.GOOGLE_TTS_API_KEY
  if (!key) {
    return new Response(JSON.stringify({ error: 'GOOGLE_TTS_API_KEY not configured' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  try {
    const { text, language, gender }: { text: string; language: Language; gender: Gender } =
      await req.json()

    if (!text.trim()) {
      return new Response(JSON.stringify({ error: 'No text provided' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const voice = getVoiceConfig(language, gender)

    const res = await fetch(
      `https://texttospeech.googleapis.com/v1/text:synthesize?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          input: { text },
          voice: {
            languageCode: voice.languageCode,
            name: voice.name,
          },
          audioConfig: {
            audioEncoding: 'MP3',
            speakingRate: 1.0,
            pitch: 0,
          },
        }),
      }
    )

    if (!res.ok) {
      const err = await res.text()
      console.error('[/api/tts] Google TTS error:', err)
      return new Response(JSON.stringify({ error: 'Google TTS request failed' }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const data = await res.json()
    return new Response(JSON.stringify({ audioContent: data.audioContent }), {
      headers: { 'Content-Type': 'application/json' },
    })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error('[/api/tts] error:', msg)
    return new Response(JSON.stringify({ error: msg }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
