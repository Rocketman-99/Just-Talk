'use client'

import { useState, useCallback } from 'react'
import type { IdeaResult, Language, PartnerConfig } from '@/types'

export function useIdea() {
  const [idea, setIdea] = useState<IdeaResult | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const fetchIdea = useCallback(
    async (
      conversationHistory: { role: 'user' | 'assistant'; content: string }[],
      partner: PartnerConfig,
      targetLanguage: Language,
      lastAIMessage: string,
      uiLanguage: Language
    ) => {
      setIsLoading(true)
      setIdea(null)
      setError('')

      try {
        const res = await fetch('/api/idea', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            conversationHistory,
            partner,
            targetLanguage,
            lastAIMessage,
            uiLanguage,
          }),
        })
        const data = await res.json()
        if (data.error) throw new Error(data.error)
        setIdea(data as IdeaResult)
      } catch {
        setError('아이디어를 불러오는 데 실패했습니다.')
      } finally {
        setIsLoading(false)
      }
    },
    []
  )

  const reset = useCallback(() => {
    setIdea(null)
    setError('')
  }, [])

  return { idea, isLoading, error, fetchIdea, reset }
}
