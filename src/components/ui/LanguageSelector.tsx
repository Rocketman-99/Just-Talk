'use client'

import type { Language } from '@/types'
import { LANGUAGES, LANGUAGE_ORDER } from '@/lib/languages'

interface Props {
  currentLanguage: Language
  onLanguageChange: (lang: Language) => void
}

export function LanguageSelector({ currentLanguage, onLanguageChange }: Props) {
  return (
    <div className="flex gap-1 overflow-x-auto scrollbar-hide py-1 px-2">
      {LANGUAGE_ORDER.map((lang) => {
        const config = LANGUAGES[lang]
        const isActive = lang === currentLanguage
        return (
          <button
            key={lang}
            onClick={() => onLanguageChange(lang)}
            className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all
              ${isActive
                ? 'bg-teal-500 text-white shadow-md scale-105'
                : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
              }`}
          >
            <span>{config.flag}</span>
            <span className="uppercase text-xs font-bold">{lang}</span>
          </button>
        )
      })}
    </div>
  )
}
