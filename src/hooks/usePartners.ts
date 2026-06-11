'use client'

import { useState, useCallback, useEffect } from 'react'
import type { SavedPartner } from '@/types'

const STORAGE_KEY = 'just-talk-partners'

export function usePartners() {
  const [partners, setPartners] = useState<SavedPartner[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) setPartners(JSON.parse(saved))
    } catch {
      // ignore
    }
  }, [])

  const savePartner = useCallback((p: SavedPartner) => {
    setPartners((prev) => {
      const filtered = prev.filter(
        (existing) => !(existing.name === p.name && existing.country === p.country)
      )
      const updated = [p, ...filtered].slice(0, 10)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  const deletePartner = useCallback((name: string, country: string) => {
    setPartners((prev) => {
      const updated = prev.filter((p) => !(p.name === name && p.country === country))
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
      return updated
    })
  }, [])

  return { partners, savePartner, deletePartner }
}
