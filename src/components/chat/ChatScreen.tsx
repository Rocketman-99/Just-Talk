'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useConversation } from '@/context/ConversationContext'
import { useChat } from '@/hooks/useChat'
import { MessageList } from './MessageList'
import { InputBar } from './InputBar'
import { IdeaPanel } from './IdeaPanel'
import { TranslatePanel } from './TranslatePanel'
import { LanguageSelector } from '@/components/ui/LanguageSelector'
import type { Language } from '@/types'
import { LANGUAGES } from '@/lib/languages'

export function ChatScreen() {
  const router = useRouter()
  const { messages, partner, targetLanguage, setTargetLanguage } = useConversation()
  const { sendMessage, isLoading } = useChat()

  const [ideaOpen, setIdeaOpen] = useState(false)
  const [translateOpen, setTranslateOpen] = useState(false)
  const [translateText, setTranslateText] = useState('')
  const [translateMode, setTranslateMode] = useState<'ai' | 'user'>('ai')
  const [translateFrom, setTranslateFrom] = useState<Language>(targetLanguage)
  const [translateTo, setTranslateTo] = useState<Language>('ko')
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    setIsReady(true)
  }, [])

  useEffect(() => {
    if (isReady && !partner) {
      router.push('/')
    }
  }, [isReady, partner, router])

  if (!isReady || !partner) return null

  const lastAIMessage =
    [...messages].reverse().find((m) => m.role === 'assistant' && m.content)?.content || ''

  // AI 말풍선 🌐: targetLanguage → 한국어
  const handleTranslateAI = (text: string) => {
    setTranslateText(text)
    setTranslateMode('ai')
    setTranslateFrom(targetLanguage)
    setTranslateTo('ko')
    setIdeaOpen(false)
    setTranslateOpen(true)
  }

  // 내 입력 🔄: 한국어 → targetLanguage
  const handleTranslateUser = (text: string) => {
    setTranslateText(text)
    setTranslateMode('user')
    setTranslateFrom('ko')
    setTranslateTo(targetLanguage)
    setIdeaOpen(false)
    setTranslateOpen(true)
  }

  const handleIdeaOpen = () => {
    if (!lastAIMessage) return
    setTranslateOpen(false)
    setIdeaOpen(true)
  }

  const handleLanguageChange = (lang: Language) => {
    setTargetLanguage(lang)
    setIdeaOpen(false)
    setTranslateOpen(false)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="bg-slate-900/80 backdrop-blur border-b border-white/10">
        <LanguageSelector currentLanguage={targetLanguage} onLanguageChange={handleLanguageChange} />
        <div className="flex items-center justify-between px-4 py-2">
          <button
            onClick={() => router.push('/')}
            className="text-white/40 hover:text-white text-sm transition-colors"
          >
            ← 설정
          </button>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white font-bold text-sm">
              {partner.name[0]}
            </div>
            <div>
              <p className="text-white text-sm font-semibold">{partner.name}</p>
              <p className="text-white/40 text-xs">{partner.country} · {LANGUAGES[targetLanguage].flag} {LANGUAGES[targetLanguage].nativeName}</p>
            </div>
          </div>
          <div className="text-xs text-white/30">
            {partner.level === 'low' ? '초급' : partner.level === 'medium' ? '중급' : '고급'}
          </div>
        </div>
      </div>

      {/* Messages */}
      <MessageList
        messages={messages}
        partnerName={partner.name}
        partnerGender={partner.gender}
        onTranslateAI={handleTranslateAI}
      />

      {/* Bottom section */}
      <div className="relative border-t border-white/10">
        {/* Panels (slide up) */}
        {ideaOpen && (
          <IdeaPanel
            isOpen={ideaOpen}
            onClose={() => setIdeaOpen(false)}
            partner={partner}
            targetLanguage={targetLanguage}
          />
        )}
        {translateOpen && (
          <TranslatePanel
            isOpen={translateOpen}
            onClose={() => setTranslateOpen(false)}
            text={translateText}
            fromLanguage={translateFrom}
            toLanguage={translateTo}
            mode={translateMode}
          />
        )}

        {/* Action buttons */}
        <div className="flex gap-2 px-3 pt-2">
          <button
            onClick={handleIdeaOpen}
            disabled={!lastAIMessage || isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-medium hover:bg-amber-500/30 disabled:opacity-30 transition-all border border-amber-500/20"
          >
            💡 아이디어
          </button>
        </div>

        {/* Input bar */}
        <InputBar
          onSend={sendMessage}
          isLoading={isLoading}
          targetLanguage={targetLanguage}
          onTranslateUserInput={handleTranslateUser}
        />
      </div>
    </div>
  )
}
