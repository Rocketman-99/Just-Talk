'use client'

import {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useEffect,
  type ReactNode,
} from 'react'
import type { Message, PartnerConfig, Language } from '@/types'

interface ConversationState {
  messages: Message[]
  partner: PartnerConfig | null
  targetLanguage: Language
  uiLanguage: Language
}

type Action =
  | { type: 'SET_PARTNER'; partner: PartnerConfig }
  | { type: 'SET_LANGUAGE'; language: Language }
  | { type: 'SET_UI_LANGUAGE'; language: Language }
  | { type: 'ADD_MESSAGE'; message: Message }
  | { type: 'APPEND_LAST_MESSAGE'; delta: string }
  | { type: 'CLEAR_MESSAGES' }
  | { type: 'LOAD_FROM_STORAGE'; state: Partial<ConversationState> }

interface ConversationContextValue extends ConversationState {
  setPartner: (config: PartnerConfig, language: Language) => void
  setTargetLanguage: (lang: Language) => void
  setUiLanguage: (lang: Language) => void
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void
  appendLastMessage: (delta: string) => void
  clearMessages: () => void
}

const ConversationContext = createContext<ConversationContextValue | null>(null)

function reducer(state: ConversationState, action: Action): ConversationState {
  switch (action.type) {
    case 'SET_PARTNER':
      return { ...state, partner: action.partner }
    case 'SET_LANGUAGE':
      return { ...state, targetLanguage: action.language }
    case 'SET_UI_LANGUAGE':
      return { ...state, uiLanguage: action.language }
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.message] }
    case 'APPEND_LAST_MESSAGE':
      return {
        ...state,
        messages: state.messages.map((m, i) =>
          i === state.messages.length - 1
            ? { ...m, content: m.content + action.delta }
            : m
        ),
      }
    case 'CLEAR_MESSAGES':
      return { ...state, messages: [] }
    case 'LOAD_FROM_STORAGE':
      return { ...state, ...action.state }
    default:
      return state
  }
}

const initialState: ConversationState = {
  messages: [],
  partner: null,
  targetLanguage: 'en',
  uiLanguage: 'ko',
}

export function ConversationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    try {
      const savedPartner = localStorage.getItem('just-talk-partner')
      const savedLang = localStorage.getItem('just-talk-language')
      const savedUiLang = localStorage.getItem('just-talk-ui-language')
      const partial: Partial<ConversationState> = {}
      if (savedPartner) partial.partner = JSON.parse(savedPartner) as PartnerConfig
      if (savedLang) partial.targetLanguage = savedLang as Language
      if (savedUiLang) partial.uiLanguage = savedUiLang as Language
      if (Object.keys(partial).length > 0) {
        dispatch({ type: 'LOAD_FROM_STORAGE', state: partial })
      }
    } catch {
      // ignore
    }
  }, [])

  const setPartner = useCallback((config: PartnerConfig, language: Language) => {
    dispatch({ type: 'SET_PARTNER', partner: config })
    dispatch({ type: 'SET_LANGUAGE', language })
    dispatch({ type: 'CLEAR_MESSAGES' })
    try {
      localStorage.setItem('just-talk-partner', JSON.stringify(config))
      localStorage.setItem('just-talk-language', language)
    } catch {
      // ignore
    }
  }, [])

  const setTargetLanguage = useCallback((lang: Language) => {
    dispatch({ type: 'SET_LANGUAGE', language: lang })
    try {
      localStorage.setItem('just-talk-language', lang)
    } catch {
      // ignore
    }
  }, [])

  const setUiLanguage = useCallback((lang: Language) => {
    dispatch({ type: 'SET_UI_LANGUAGE', language: lang })
    try {
      localStorage.setItem('just-talk-ui-language', lang)
    } catch {
      // ignore
    }
  }, [])

  const addMessage = useCallback((msg: Omit<Message, 'id' | 'timestamp'>) => {
    const message: Message = {
      ...msg,
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      timestamp: Date.now(),
    }
    dispatch({ type: 'ADD_MESSAGE', message })
  }, [])

  const appendLastMessage = useCallback((delta: string) => {
    dispatch({ type: 'APPEND_LAST_MESSAGE', delta })
  }, [])

  const clearMessages = useCallback(() => {
    dispatch({ type: 'CLEAR_MESSAGES' })
  }, [])

  return (
    <ConversationContext.Provider
      value={{
        ...state,
        setPartner,
        setTargetLanguage,
        setUiLanguage,
        addMessage,
        appendLastMessage,
        clearMessages,
      }}
    >
      {children}
    </ConversationContext.Provider>
  )
}

export function useConversation() {
  const ctx = useContext(ConversationContext)
  if (!ctx) throw new Error('useConversation must be used within ConversationProvider')
  return ctx
}
