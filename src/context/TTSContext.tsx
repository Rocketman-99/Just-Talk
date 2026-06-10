'use client'

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from 'react'
import type { Language, Gender } from '@/types'
import { LANGUAGES } from '@/lib/languages'

interface TTSContextValue {
  isSpeaking: boolean
  speakingId: string | null
  speak: (text: string, language: Language, gender: Gender, id: string) => void
  stop: () => void
  voices: SpeechSynthesisVoice[]
  isSupported: boolean
}

const TTSContext = createContext<TTSContextValue | null>(null)

const MALE_VOICE_HINTS = ['male', 'man', 'daniel', 'jorge', 'hugo', 'thomas', 'pierre', 'otto', 'oskar', 'luca', 'martin']
const FEMALE_VOICE_HINTS = ['female', 'woman', 'kyoko', 'paulina', 'amelie', 'hana', 'yuna', 'ting-ting', 'mei-jia', 'sin-ji']

export function TTSProvider({ children }: { children: ReactNode }) {
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [isSupported, setIsSupported] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    setIsSupported('speechSynthesis' in window)

    const loadVoices = () => setVoices(window.speechSynthesis.getVoices())
    loadVoices()
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices)
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices)
  }, [])

  const findVoice = useCallback(
    (language: Language, gender: Gender): SpeechSynthesisVoice | undefined => {
      const locale = LANGUAGES[language].ttsLocale
      const langCode = locale.split('-')[0]
      const localeVoices = voices.filter((v) => v.lang.startsWith(langCode))
      if (localeVoices.length === 0) return undefined

      const hints = gender === 'male' ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS
      const match = localeVoices.find((v) =>
        hints.some((h) => v.name.toLowerCase().includes(h))
      )
      return match || localeVoices[0]
    },
    [voices]
  )

  const stop = useCallback(() => {
    if (typeof window === 'undefined') return
    if (intervalRef.current) clearInterval(intervalRef.current)
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
    setSpeakingId(null)
  }, [])

  const speak = useCallback(
    (text: string, language: Language, gender: Gender, id: string) => {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return
      window.speechSynthesis.cancel()
      if (intervalRef.current) clearInterval(intervalRef.current)

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = LANGUAGES[language].ttsLocale
      utterance.rate = 0.9
      utterance.pitch = gender === 'female' ? 1.1 : 0.9

      const voice = findVoice(language, gender)
      if (voice) utterance.voice = voice

      // Chrome cut-off workaround: resume every 14s
      intervalRef.current = setInterval(() => {
        if (window.speechSynthesis.paused) window.speechSynthesis.resume()
      }, 14000)

      utterance.onstart = () => {
        setIsSpeaking(true)
        setSpeakingId(id)
      }
      utterance.onend = () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
        setIsSpeaking(false)
        setSpeakingId(null)
      }
      utterance.onerror = () => {
        if (intervalRef.current) clearInterval(intervalRef.current)
        setIsSpeaking(false)
        setSpeakingId(null)
      }

      window.speechSynthesis.speak(utterance)
    },
    [findVoice]
  )

  return (
    <TTSContext.Provider value={{ isSpeaking, speakingId, speak, stop, voices, isSupported }}>
      {children}
    </TTSContext.Provider>
  )
}

export function useTTSContext() {
  const ctx = useContext(TTSContext)
  if (!ctx) throw new Error('useTTSContext must be used within TTSProvider')
  return ctx
}
