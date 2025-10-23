import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Jawn-GPT - Your Obnoxiously Philly AI',
  description: 'Talk or type to Jawn-GPT, the AI chatbot with South Philly attitude. Features voice input and output for the ultimate conversational experience.',
  keywords: 'AI chatbot, voice assistant, Philadelphia, Philly slang, GPT, speech recognition',
  authors: [{ name: 'Jawn-GPT Team' }],
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#004C54',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  )
}
