import type { Language, Gender } from '@/types'

interface VoiceConfig {
  languageCode: string
  name: string
}

const VOICE_MAP: Record<Language, Record<Gender, VoiceConfig>> = {
  en: {
    male:   { languageCode: 'en-US', name: 'en-US-Neural2-D' },
    female: { languageCode: 'en-US', name: 'en-US-Neural2-F' },
  },
  ja: {
    male:   { languageCode: 'ja-JP', name: 'ja-JP-Neural2-C' },
    female: { languageCode: 'ja-JP', name: 'ja-JP-Neural2-B' },
  },
  zh: {
    male:   { languageCode: 'cmn-CN', name: 'cmn-CN-Neural2-B' },
    female: { languageCode: 'cmn-CN', name: 'cmn-CN-Neural2-A' },
  },
  es: {
    male:   { languageCode: 'es-ES', name: 'es-ES-Neural2-B' },
    female: { languageCode: 'es-ES', name: 'es-ES-Neural2-A' },
  },
  fr: {
    male:   { languageCode: 'fr-FR', name: 'fr-FR-Neural2-B' },
    female: { languageCode: 'fr-FR', name: 'fr-FR-Neural2-A' },
  },
  ko: {
    male:   { languageCode: 'ko-KR', name: 'ko-KR-Neural2-C' },
    female: { languageCode: 'ko-KR', name: 'ko-KR-Neural2-A' },
  },
  de: {
    male:   { languageCode: 'de-DE', name: 'de-DE-Neural2-B' },
    female: { languageCode: 'de-DE', name: 'de-DE-Neural2-A' },
  },
}

export function getVoiceConfig(language: Language, gender: Gender): VoiceConfig {
  return VOICE_MAP[language][gender]
}
