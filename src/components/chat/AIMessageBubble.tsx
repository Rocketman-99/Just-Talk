'use client'

import type { Message, Language, Gender } from '@/types'
import { LoadingDots } from '@/components/ui/LoadingDots'
import { useTTSContext } from '@/context/TTSContext'

interface Props {
  message: Message
  partnerName: string
  partnerGender: Gender
  onTranslate: (text: string) => void
}

export function AIMessageBubble({ message, partnerName, partnerGender, onTranslate }: Props) {
  const { speak, stop, speakingId } = useTTSContext()
  const isSpeaking = speakingId === message.id

  const handleSpeak = () => {
    if (isSpeaking) {
      stop()
    } else {
      speak(message.content, message.language, partnerGender, message.id)
    }
  }

  return (
    <div className="flex flex-col items-start gap-1 max-w-[85%]">
      <div className="text-xs text-white/50 ml-1">{partnerName}</div>
      <div className="bg-teal-600/90 text-white rounded-2xl rounded-tl-sm px-4 py-3 shadow-md">
        {message.content ? (
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        ) : (
          <LoadingDots />
        )}
      </div>
      {message.content && (
        <div className="flex items-center gap-2 ml-1">
          <button
            onClick={() => onTranslate(message.content)}
            className="text-xs text-white/50 hover:text-white transition-colors flex items-center gap-1"
            title="번역하기"
          >
            🌐 <span>번역</span>
          </button>
          <button
            onClick={handleSpeak}
            className={`text-xs transition-colors flex items-center gap-1 ${
              isSpeaking ? 'text-teal-300 animate-pulse' : 'text-white/50 hover:text-white'
            }`}
            title={isSpeaking ? '정지' : '듣기'}
          >
            🔊 <span>{isSpeaking ? '정지' : '듣기'}</span>
          </button>
        </div>
      )}
    </div>
  )
}
