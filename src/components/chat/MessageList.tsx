'use client'

import { useEffect, useRef } from 'react'
import type { Message, Gender } from '@/types'
import { AIMessageBubble } from './AIMessageBubble'
import { UserMessageBubble } from './UserMessageBubble'

interface Props {
  messages: Message[]
  partnerName: string
  partnerGender: Gender
  onTranslateAI: (text: string) => void
}

export function MessageList({ messages, partnerName, partnerGender, onTranslateAI }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center text-white/40">
          <div className="text-4xl mb-3">💬</div>
          <p className="text-sm">대화를 시작해보세요!</p>
          <p className="text-xs mt-1 opacity-70">아래에 메시지를 입력하거나 🎤 버튼을 눌러보세요</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((msg) =>
        msg.role === 'assistant' ? (
          <AIMessageBubble
            key={msg.id}
            message={msg}
            partnerName={partnerName}
            partnerGender={partnerGender}
            onTranslate={onTranslateAI}
          />
        ) : (
          <UserMessageBubble key={msg.id} message={msg} />
        )
      )}
      <div ref={bottomRef} />
    </div>
  )
}
