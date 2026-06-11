'use client'

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  type ReactNode,
} from 'react'
import type { Language, Gender } from '@/types'

interface TTSContextValue {
  isSpeaking: boolean
  speakingId: string | null
  speak: (text: string, language: Language, gender: Gender, id: string) => void
  stop: () => void
}

const TTSContext = createContext<TTSContextValue | null>(null)

export function TTSProvider({ children }: { children: ReactNode }) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause()
      audioRef.current.src = ''
      audioRef.current = null
    }
    setIsSpeaking(false)
    setSpeakingId(null)
  }, [])

  const speak = useCallback(
    async (text: string, language: Language, gender: Gender, id: string) => {
      stop()
      setIsSpeaking(true)
      setSpeakingId(id)

      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text, language, gender }),
        })

        if (!res.ok) throw new Error('TTS request failed')
        const data = await res.json()
        if (data.error) throw new Error(data.error)

        const audio = new Audio(`data:audio/mp3;base64,${data.audioContent}`)
        audioRef.current = audio

        audio.onended = () => {
          setIsSpeaking(false)
          setSpeakingId(null)
          audioRef.current = null
        }
        audio.onerror = () => {
          setIsSpeaking(false)
          setSpeakingId(null)
          audioRef.current = null
        }

        await audio.play()
      } catch (err) {
        console.error('[TTS]', err)
        setIsSpeaking(false)
        setSpeakingId(null)
      }
    },
    [stop]
  )

  return (
    <TTSContext.Provider value={{ isSpeaking, speakingId, speak, stop }}>
      {children}
    </TTSContext.Provider>
  )
}

export function useTTSContext() {
  const ctx = useContext(TTSContext)
  if (!ctx) throw new Error('useTTSContext must be used within TTSProvider')
  return ctx
}
