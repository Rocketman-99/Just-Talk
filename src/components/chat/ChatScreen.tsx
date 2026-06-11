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
  const { messages, partner, targetLanguage, uiLanguage, setTargetLanguage, setUiLanguage } =
    useConversation()
  const { sendMessage, isLoading } = useChat()

  const [ideaOpen, setIdeaOpen] = useState(false)
  const [translateOpen, setTranslateOpen] = useState(false)
  const [translateText, setTranslateText] = useState('')
  const [translateMode, setTranslateMode] = useState<'ai' | 'user'>('ai')
  const [translateFrom, setTranslateFrom] = useState<Language>(targetLanguage)
  const [translateTo, setTranslateTo] = useState<Language>(uiLanguage)
  const [showUiLangPicker, setShowUiLangPicker] = useState(false)
  const [isReady, setIsReady] = useState(false)

  useEffect(() => { setIsReady(true) }, [])

  useEffect(() => {
    if (isReady && !partner) router.push('/')
  }, [isReady, partner, router])

  if (!isReady || !partner) return null

  const lastAIMessage =
    [...messages].reverse().find((m) => m.role === 'assistant' && m.content)?.content || ''

  // AI 말풍선 🌐: targetLanguage → uiLanguage
  const handleTranslateAI = (text: string) => {
    setTranslateText(text)
    setTranslateMode('ai')
    setTranslateFrom(targetLanguage)
    setTranslateTo(uiLanguage)
    setIdeaOpen(false)
    setTranslateOpen(true)
  }

  // 내 입력 🔄: uiLanguage → targetLanguage
  const handleTranslateUser = (text: string) => {
    setTranslateText(text)
    setTranslateMode('user')
    setTranslateFrom(uiLanguage)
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
        {/* 연습 언어 선택 */}
        <LanguageSelector currentLanguage={targetLanguage} onLanguageChange={handleLanguageChange} />

        {/* 파트너 헤더 */}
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
              <p className="text-white/40 text-xs">
                {partner.country} · {LANGUAGES[targetLanguage].flag} {LANGUAGES[targetLanguage].nativeName}
              </p>
            </div>
          </div>

          {/* 내 언어 선택 */}
          <div className="relative">
            <button
              onClick={() => setShowUiLangPicker((v) => !v)}
              className="flex items-center gap-1 text-xs text-white/50 hover:text-white bg-white/10 hover:bg-white/20 rounded-lg px-2 py-1 transition-all"
              title="나의 언어 (설명 언어)"
            >
              {LANGUAGES[uiLanguage].flag}
              <span className="uppercase">{uiLanguage}</span>
            </button>
            {showUiLangPicker && (
              <div className="absolute right-0 top-full mt-1 bg-slate-800 border border-white/20 rounded-xl overflow-hidden shadow-xl z-20 w-36">
                <p className="text-white/40 text-xs px-3 pt-2 pb-1">나의 언어</p>
                {(['ko', 'en', 'ja', 'zh', 'es', 'fr', 'de'] as Language[]).map((lang) => (
                  <button
                    key={lang}
                    onClick={() => {
                      setUiLanguage(lang)
                      setShowUiLangPicker(false)
                    }}
                    className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors
                      ${uiLanguage === lang ? 'text-teal-400 bg-teal-500/10' : 'text-white/70 hover:bg-white/10'}`}
                  >
                    {LANGUAGES[lang].flag} {LANGUAGES[lang].nativeName}
                  </button>
                ))}
              </div>
            )}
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
        {ideaOpen && (
          <IdeaPanel
            isOpen={ideaOpen}
            onClose={() => setIdeaOpen(false)}
            partner={partner}
            targetLanguage={targetLanguage}
            uiLanguage={uiLanguage}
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

        {/* 액션 버튼 */}
        <div className="flex gap-2 px-3 pt-2">
          <button
            onClick={handleIdeaOpen}
            disabled={!lastAIMessage || isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-medium hover:bg-amber-500/30 disabled:opacity-30 transition-all border border-amber-500/20"
          >
            💡 아이디어
          </button>
        </div>

        <InputBar
          onSend={sendMessage}
          isLoading={isLoading}
          targetLanguage={targetLanguage}
          onTranslateUserInput={handleTranslateUser}
        />
      </div>

      {/* 피커 닫기 오버레이 */}
      {showUiLangPicker && (
        <div className="fixed inset-0 z-10" onClick={() => setShowUiLangPicker(false)} />
      )}
    </div>
  )
}
