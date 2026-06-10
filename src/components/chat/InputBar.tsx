'use client'

import { useState, useEffect, useRef, type KeyboardEvent } from 'react'
import { useSTT } from '@/hooks/useSTT'
import type { Language } from '@/types'

interface Props {
  onSend: (text: string) => void
  isLoading: boolean
  targetLanguage: Language
  onTranslateUserInput: (text: string) => void
}

export function InputBar({ onSend, isLoading, targetLanguage, onTranslateUserInput }: Props) {
  const [text, setText] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const { transcript, isListening, isSupported, start, stop, clearTranscript } = useSTT(targetLanguage)

  // Sync STT transcript to textarea
  useEffect(() => {
    if (transcript) {
      setText(transcript)
    }
  }, [transcript])

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return
    onSend(trimmed)
    setText('')
    clearTranscript()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleMic = () => {
    if (isListening) {
      stop()
    } else {
      clearTranscript()
      start()
    }
  }

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = `${Math.min(ta.scrollHeight, 96)}px`
  }, [text])

  return (
    <div className="flex items-end gap-2 p-3 bg-white/5 border-t border-white/10">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="메시지를 입력하세요... (Shift+Enter로 줄바꿈)"
        rows={1}
        className="flex-1 resize-none bg-white/10 text-white placeholder-white/40 rounded-xl px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-teal-500 transition-all min-h-[40px] max-h-24"
      />
      {isSupported && (
        <button
          onClick={handleMic}
          className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-all
            ${isListening
              ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50'
              : 'bg-white/10 hover:bg-white/20'
            }`}
          title={isListening ? '녹음 중지' : '음성 입력'}
        >
          🎤
        </button>
      )}
      <button
        onClick={() => text.trim() && onTranslateUserInput(text.trim())}
        disabled={!text.trim()}
        className="flex-shrink-0 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 flex items-center justify-center transition-all"
        title="내 입력 번역"
      >
        🔄
      </button>
      <button
        onClick={handleSend}
        disabled={!text.trim() || isLoading}
        className="flex-shrink-0 w-10 h-10 rounded-full bg-teal-500 hover:bg-teal-400 disabled:opacity-40 flex items-center justify-center transition-all shadow-lg"
        title="전송"
      >
        ➤
      </button>
    </div>
  )
}
