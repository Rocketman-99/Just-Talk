import type { Language } from '@/types'

export interface LanguageConfig {
  name: string
  flag: string
  ttsLocale: string
  bcp47: string
  nativeName: string
}

export const LANGUAGES: Record<Language, LanguageConfig> = {
  en: { name: 'English',  nativeName: 'English',  flag: '🇺🇸', ttsLocale: 'en-US', bcp47: 'en-US' },
  ja: { name: 'Japanese', nativeName: '日本語',    flag: '🇯🇵', ttsLocale: 'ja-JP', bcp47: 'ja-JP' },
  zh: { name: 'Chinese',  nativeName: '中文',      flag: '🇨🇳', ttsLocale: 'zh-CN', bcp47: 'zh-CN' },
  es: { name: 'Spanish',  nativeName: 'Español',   flag: '🇪🇸', ttsLocale: 'es-ES', bcp47: 'es-ES' },
  fr: { name: 'French',   nativeName: 'Français',  flag: '🇫🇷', ttsLocale: 'fr-FR', bcp47: 'fr-FR' },
  ko: { name: 'Korean',   nativeName: '한국어',     flag: '🇰🇷', ttsLocale: 'ko-KR', bcp47: 'ko-KR' },
  de: { name: 'German',   nativeName: 'Deutsch',   flag: '🇩🇪', ttsLocale: 'de-DE', bcp47: 'de-DE' },
}

export const LANGUAGE_ORDER: Language[] = ['en', 'ja', 'zh', 'es', 'fr', 'ko', 'de']
