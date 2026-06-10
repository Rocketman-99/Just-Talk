'use client'

import { useState, useCallback } from 'react'
import { useConversation } from '@/context/ConversationContext'
import type { ChatRequest } from '@/types'

export function useChat() {
  const [isLoading, setIsLoading] = useState(false)
  const { messages, partner, targetLanguage, addMessage, appendLastMessage } = useConversation()

  const sendMessage = useCallback(
    async (userContent: string) => {
      if (!partner || !userContent.trim() || isLoading) return

      // Add user message
      addMessage({ role: 'user', content: userContent, language: targetLanguage })

      // Add empty assistant placeholder
      addMessage({ role: 'assistant', content: '', language: targetLanguage })

      setIsLoading(true)

      try {
        const history = messages
          .slice(-19)
          .map((m) => ({ role: m.role, content: m.content }))
        history.push({ role: 'user', content: userContent })

        const body: ChatRequest = { messages: history, partner, targetLanguage }

        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        })

        if (!response.ok || !response.body) {
          throw new Error('Network error')
        }

        const reader = response.body.getReader()
        const decoder = new TextDecoder()

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          const chunk = decoder.decode(value, { stream: true })
          const lines = chunk.split('\n')

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            const data = line.slice(6).trim()
            if (data === '[DONE]') break
            try {
              const parsed = JSON.parse(data)
              if (parsed.text) appendLastMessage(parsed.text)
              if (parsed.error) throw new Error(parsed.error)
            } catch {
              // ignore malformed SSE lines
            }
          }
        }
      } catch {
        appendLastMessage('\n\n⚠️ 연결 오류가 발생했습니다. 다시 시도해주세요.')
      } finally {
        setIsLoading(false)
      }
    },
    [messages, partner, targetLanguage, addMessage, appendLastMessage, isLoading]
  )

  return { sendMessage, isLoading }
}
