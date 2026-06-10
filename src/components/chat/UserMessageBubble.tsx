import type { Message } from '@/types'

interface Props {
  message: Message
}

export function UserMessageBubble({ message }: Props) {
  return (
    <div className="flex justify-end max-w-[85%] ml-auto">
      <div className="bg-white/15 text-white rounded-2xl rounded-tr-sm px-4 py-3 shadow-md">
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  )
}
