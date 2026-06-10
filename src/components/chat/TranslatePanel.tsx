'use client'

import { useEffect } from 'react'
import type { Language } from '@/types'
import { useTranslate } from '@/hooks/useTranslate'
import { useTTSContext } from '@/context/TTSContext'
import { LoadingDots } from '@/components/ui/LoadingDots'
import { useConversation } from '@/context/ConversationContext'

interface Props {
  isOpen: boolean
  onClose: () => void
  text: string
  fromLanguage: Language
  toLanguage: Language
  mode: 'ai' | 'user'
}

export function TranslatePanel({ isOpen, onClose, text, fromLanguage, toLanguage, mode }: Props) {
  const { partner } = useConversation()
  const { translated, isLoading, error, translate, reset } = useTranslate()
  const { speak } = useTTSContext()

  useEffect(() => {
    if (isOpen && text) {
      translate(text, fromLanguage, toLanguage)
    }
    if (!isOpen) reset()
  }, [isOpen, text]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null

  const title = mode === 'ai' ? `🌐 ${partner?.name || 'AI'}의 말 번역` : '🔄 내 입력 번역'

  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 mx-2 bg-slate-800 border border-white/20 rounded-2xl shadow-2xl overflow-hidden z-10">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span className="font-semibold text-white">{title}</span>
        <button onClick={onClose} className="text-white/50 hover:text-white text-xl">×</button>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <p className="text-xs text-white/40 mb-1">원문</p>
          <p className="text-white/80 text-sm leading-relaxed">{text}</p>
        </div>
        <div className="border-t border-white/10 pt-3">
          <p className="text-xs text-white/40 mb-1">번역</p>
          {isLoading && (
            <div className="text-white/60">
              <LoadingDots />
            </div>
          )}
          {error && <p className="text-red-400 text-sm">{error}</p>}
          {translated && (
            <>
              <p className="text-white text-sm leading-relaxed">{translated}</p>
              <button
                onClick={() => speak(translated, toLanguage, partner?.gender || 'female', 'translate')}
                className="mt-2 flex items-center gap-2 text-sm text-teal-400 hover:text-teal-300 transition-colors"
              >
                🔊 <span>번역 듣기</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
