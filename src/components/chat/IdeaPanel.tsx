'use client'

import { useEffect } from 'react'
import type { Language, PartnerConfig } from '@/types'
import { useIdea } from '@/hooks/useIdea'
import { useConversation } from '@/context/ConversationContext'
import { useTTSContext } from '@/context/TTSContext'
import { LoadingDots } from '@/components/ui/LoadingDots'

interface Props {
  isOpen: boolean
  onClose: () => void
  partner: PartnerConfig
  targetLanguage: Language
  uiLanguage: Language
}

export function IdeaPanel({ isOpen, onClose, partner, targetLanguage, uiLanguage }: Props) {
  const { messages } = useConversation()
  const { idea, isLoading, error, fetchIdea, reset } = useIdea()
  const { speak } = useTTSContext()

  const lastAIMessage =
    [...messages].reverse().find((m) => m.role === 'assistant' && m.content)?.content || ''

  useEffect(() => {
    if (isOpen && lastAIMessage) {
      const history = messages.slice(-6).map((m) => ({ role: m.role, content: m.content }))
      fetchIdea(history, partner, targetLanguage, lastAIMessage, uiLanguage)
    }
    if (!isOpen) reset()
  }, [isOpen]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!isOpen) return null

  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 mx-2 bg-slate-800 border border-white/20 rounded-2xl shadow-2xl overflow-hidden z-10">
      <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
        <span className="font-semibold text-white flex items-center gap-2">
          💡 <span>이런 말 어때요?</span>
        </span>
        <button onClick={onClose} className="text-white/50 hover:text-white text-xl">×</button>
      </div>
      <div className="p-4">
        {isLoading && (
          <div className="text-white/60 flex items-center gap-2">
            <LoadingDots /> <span className="text-sm">생성 중...</span>
          </div>
        )}
        {error && <p className="text-red-400 text-sm">{error}</p>}
        {idea && (
          <div className="space-y-3">
            <div className="bg-teal-500/20 border border-teal-500/30 rounded-xl p-3">
              <p className="text-white font-medium text-base leading-relaxed">{idea.suggestion}</p>
            </div>
            <p className="text-white/60 text-sm">{idea.meaning}</p>
            <button
              onClick={() => speak(idea.suggestion, targetLanguage, partner.gender, 'idea')}
              className="flex items-center gap-2 text-sm text-teal-400 hover:text-teal-300 transition-colors"
            >
              🔊 <span>들어보기</span>
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
