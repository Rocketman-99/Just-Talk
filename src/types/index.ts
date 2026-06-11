export type Language = 'en' | 'ja' | 'zh' | 'es' | 'fr' | 'ko' | 'de'

export type Level = 'low' | 'medium' | 'high'

export type Gender = 'male' | 'female'

export interface PartnerConfig {
  country: string
  name: string
  gender: Gender
  level: Level
  situation: string
}

export interface SavedPartner {
  name: string
  country: string
  gender: Gender
}

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  language: Language
}

export interface IdeaResult {
  suggestion: string
  meaning: string
}

export interface TranslateResult {
  translated: string
}

export interface ChatRequest {
  messages: { role: 'user' | 'assistant'; content: string }[]
  partner: PartnerConfig
  targetLanguage: Language
}

export interface TranslateRequest {
  text: string
  fromLanguage: Language
  toLanguage: Language
}

export interface IdeaRequest {
  conversationHistory: { role: 'user' | 'assistant'; content: string }[]
  partner: PartnerConfig
  targetLanguage: Language
  lastAIMessage: string
  uiLanguage: Language
}
