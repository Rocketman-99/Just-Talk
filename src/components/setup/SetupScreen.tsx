'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useConversation } from '@/context/ConversationContext'
import { usePartners } from '@/hooks/usePartners'
import { COUNTRIES } from '@/lib/countries'
import { LANGUAGES, LANGUAGE_ORDER } from '@/lib/languages'
import type { PartnerConfig, Gender, Level, Language } from '@/types'

const LEVEL_INFO: Record<Level, { label: string; desc: string; emoji: string }> = {
  low:    { label: '초급', desc: '쉬운 단어, 짧은 문장 (A1-A2)', emoji: '🌱' },
  medium: { label: '중급', desc: '자연스러운 일상 회화 (B1-B2)', emoji: '🌿' },
  high:   { label: '고급', desc: '전문 용어, 복잡한 표현 (C1-C2)', emoji: '🌳' },
}

export function SetupScreen() {
  const router = useRouter()
  const { setPartner, uiLanguage, setUiLanguage } = useConversation()
  const { partners, savePartner, deletePartner } = usePartners()

  const [targetLanguage, setTargetLanguage] = useState<Language>('en')
  const [country, setCountry] = useState('')
  const [name, setName] = useState('')
  const [gender, setGender] = useState<Gender>('female')
  const [level, setLevel] = useState<Level>('medium')
  const [situation, setSituation] = useState('')
  const [countryQuery, setCountryQuery] = useState('')
  const [showCountryList, setShowCountryList] = useState(false)

  const filteredCountries = COUNTRIES.filter((c) =>
    c.toLowerCase().includes(countryQuery.toLowerCase())
  ).slice(0, 8)

  const handleSubmit = () => {
    if (!name.trim() || !country.trim()) return
    const config: PartnerConfig = { country, name: name.trim(), gender, level, situation }
    savePartner({ name: config.name, country: config.country, gender: config.gender })
    setPartner(config, targetLanguage)
    router.push('/chat')
  }

  const loadPartner = (p: { name: string; country: string; gender: Gender }) => {
    setName(p.name)
    setCountry(p.country)
    setGender(p.gender)
    setCountryQuery('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 className="text-4xl font-bold text-white mb-2">Just Talk 💬</h1>
          <p className="text-white/60 text-sm">AI 원어민과 실전 외국어 회화 연습</p>
        </div>

        {/* 저장된 파트너 목록 */}
        {partners.length > 0 && (
          <div className="mb-4">
            <p className="text-white/50 text-xs mb-2 px-1">저장된 대화 상대</p>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {partners.map((p) => (
                <div
                  key={`${p.name}-${p.country}`}
                  className="flex-shrink-0 relative group"
                >
                  <button
                    onClick={() => loadPartner(p)}
                    className="flex flex-col items-center gap-1 bg-white/10 hover:bg-white/20 border border-white/10 rounded-2xl px-4 py-3 transition-all min-w-[80px]"
                  >
                    <span className="text-2xl">{p.gender === 'male' ? '👨' : '👩'}</span>
                    <span className="text-white text-xs font-medium">{p.name}</span>
                    <span className="text-white/40 text-xs">{p.country.split(' ')[0]}</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      deletePartner(p.name, p.country)
                    }}
                    className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-slate-700 border border-white/20 rounded-full text-white/50 hover:text-white hover:bg-red-500 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-5 backdrop-blur">

          {/* 연습할 언어 */}
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">
              🌍 연습할 언어
            </label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_ORDER.map((lang) => (
                <button
                  key={lang}
                  onClick={() => setTargetLanguage(lang)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all
                    ${targetLanguage === lang
                      ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/30'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                >
                  <span>{LANGUAGES[lang].flag}</span>
                  <span>{LANGUAGES[lang].nativeName}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 나의 언어 (설명 받을 언어) */}
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">
              🗣️ 나의 언어 <span className="text-white/40 font-normal text-xs">(번역·설명 표시 언어)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {LANGUAGE_ORDER.map((lang) => (
                <button
                  key={lang}
                  onClick={() => setUiLanguage(lang)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all
                    ${uiLanguage === lang
                      ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/30'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                >
                  <span>{LANGUAGES[lang].flag}</span>
                  <span>{LANGUAGES[lang].nativeName}</span>
                </button>
              ))}
            </div>
          </div>

          {/* 대화 상대 이름 */}
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">
              👤 대화 상대 이름
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: Yuki, Sophie, Carlos..."
              className="w-full bg-white/10 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            />
          </div>

          {/* 국가 */}
          <div className="relative">
            <label className="block text-white/80 text-sm font-medium mb-2">
              🗺️ 대화 상대 국가
            </label>
            <input
              type="text"
              value={countryQuery || country}
              onChange={(e) => {
                setCountryQuery(e.target.value)
                setCountry('')
                setShowCountryList(true)
              }}
              onFocus={() => setShowCountryList(true)}
              placeholder="예: Japan, France, Mexico..."
              className="w-full bg-white/10 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            />
            {showCountryList && countryQuery && filteredCountries.length > 0 && (
              <div className="absolute z-20 w-full mt-1 bg-slate-800 border border-white/20 rounded-xl overflow-hidden shadow-xl">
                {filteredCountries.map((c) => (
                  <button
                    key={c}
                    onClick={() => {
                      setCountry(c)
                      setCountryQuery('')
                      setShowCountryList(false)
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-white hover:bg-white/10 transition-colors"
                  >
                    {c}
                  </button>
                ))}
              </div>
            )}
            {country && !countryQuery && (
              <div className="mt-1 text-xs text-teal-400">✓ {country}</div>
            )}
          </div>

          {/* 성별 */}
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">
              🎭 성별 (목소리 연동)
            </label>
            <div className="flex gap-3">
              {(['male', 'female'] as Gender[]).map((g) => (
                <button
                  key={g}
                  onClick={() => setGender(g)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all
                    ${gender === g
                      ? 'bg-teal-500 text-white shadow-lg shadow-teal-500/30'
                      : 'bg-white/10 text-white/70 hover:bg-white/20'
                    }`}
                >
                  {g === 'male' ? '👨 남성' : '👩 여성'}
                </button>
              ))}
            </div>
          </div>

          {/* 수준 */}
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">
              📊 수준
            </label>
            <div className="space-y-2">
              {(Object.entries(LEVEL_INFO) as [Level, typeof LEVEL_INFO[Level]][]).map(([l, info]) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all
                    ${level === l
                      ? 'bg-teal-500/20 border border-teal-500/50 text-white'
                      : 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10'
                    }`}
                >
                  <span className="text-xl">{info.emoji}</span>
                  <div>
                    <p className="font-medium text-sm">{info.label}</p>
                    <p className="text-xs opacity-70">{info.desc}</p>
                  </div>
                  {level === l && <span className="ml-auto text-teal-400">✓</span>}
                </button>
              ))}
            </div>
          </div>

          {/* 상황 설정 */}
          <div>
            <label className="block text-white/80 text-sm font-medium mb-2">
              📝 상황 설정 <span className="text-white/40 font-normal">(선택 사항)</span>
            </label>
            <textarea
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="예: 우리는 도쿄 회사의 동료입니다. 월요일 아침 점심 식사 중입니다.&#10;(비어 있으면 랜덤 주제로 대화)"
              rows={3}
              className="w-full resize-none bg-white/10 text-white placeholder-white/30 rounded-xl px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-teal-500 transition-all"
            />
          </div>

          {/* 시작 버튼 */}
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || !country.trim()}
            className="w-full py-4 rounded-2xl bg-teal-500 hover:bg-teal-400 disabled:opacity-40 text-white font-bold text-base transition-all shadow-lg shadow-teal-500/30 disabled:shadow-none"
          >
            대화 시작하기 🎯
          </button>
        </div>
      </div>
    </div>
  )
}
