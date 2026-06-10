import type { Metadata } from 'next'
import './globals.css'
import { ConversationProvider } from '@/context/ConversationContext'
import { TTSProvider } from '@/context/TTSContext'

export const metadata: Metadata = {
  title: 'Just Talk 💬',
  description: 'AI 원어민과 실전 외국어 회화 연습',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="bg-slate-900 text-white antialiased">
        <ConversationProvider>
          <TTSProvider>
            <main className="min-h-screen flex flex-col items-center justify-center">
              <div className="w-full max-w-md min-h-screen flex flex-col relative">
                {children}
              </div>
            </main>
          </TTSProvider>
        </ConversationProvider>
      </body>
    </html>
  )
}
