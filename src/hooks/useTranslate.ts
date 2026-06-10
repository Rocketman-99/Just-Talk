'use client'

import { useState, useCallback } from 'react'
import type { Language } from '@/types'

export function useTranslate() {
  const [translated, setTranslated] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const translate = useCallback(async (text: string, fromLanguage: Language, toLanguage: Language) => {
    if (!text.trim()) return
    setIsLoading(true)
    setError('')
    setTranslated('')

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, fromLanguage, toLanguage }),
      })
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      setTranslated(data.translated)
    } catch {
      setError('번역에 실패했습니다.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const reset = useCallback(() => {
    setTranslated('')
    setError('')
  }, [])

  return { translated, isLoading, error, translate, reset }
}
