'use client'

import { useState, useEffect, useRef } from 'react'
import { RefreshCw, Settings, Volume2, VolumeX } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  useChatStore,
  useMessages,
  useLoading,
  useTyping,
  useVoiceState,
  useAudioSettings,
  type Message,
} from '@/store/chatStore'
import { useAudioPlayback } from '@/hooks/useAudioPlayback'
import { MessageBubble } from './MessageBubble'
import { InputBar } from './InputBar'
import { AudioPlayer } from './AudioPlayer'
import { VoiceVisualizer } from './VoiceVisualizer'
import { Button } from './Button'

export interface ChatInterfaceProps {
  className?: string
  welcomeMessage?: string
  showHeader?: boolean
  showAudioPlayer?: boolean
}

export function ChatInterface({
  className,
  welcomeMessage = "Yo, what's good? I'm Jawn-GPT, your South Philly AI. Ask me anything, or hold the mic button to talk. Go birds! 🦅",
  showHeader = true,
  showAudioPlayer = true,
}: ChatInterfaceProps) {
  const [error, setError] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const messages = useMessages()
  const isLoading = useLoading()
  const isTyping = useTyping()
  const { autoPlayVoice, currentlyPlayingMessageId } = useVoiceState()
  const { playTextInQueue, stop } = useAudioPlayback()
  const { toggleAutoPlay, useElevenLabs } = useAudioSettings()

  const {
    addMessage,
    setLoading,
    setTyping,
    clearChat,
    getConversationHistory,
  } = useChatStore()

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Auto-play voice for assistant messages
  useEffect(() => {
    const lastMessage = messages[messages.length - 1]
    if (
      lastMessage?.role === 'assistant' &&
      autoPlayVoice &&
      !currentlyPlayingMessageId
    ) {
      // Add to queue to avoid overlapping audio
      setTimeout(() => {
        playTextInQueue(lastMessage.content)
      }, 500) // Small delay for natural feel
    }
  }, [messages, autoPlayVoice, currentlyPlayingMessageId, playTextInQueue])

  const sendMessage = async (content: string) => {
    try {
      setError(null)
      setLoading(true)

      // Add user message
      addMessage({
        role: 'user',
        content,
      })

      // Show typing indicator
      setTyping(true)

      // Call chat API
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: [{ role: 'user', content }],
          conversationHistory: getConversationHistory(),
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to get response')
      }

      const data = await response.json()

      // Add assistant message
      addMessage({
        role: 'assistant',
        content: data.message,
      })

    } catch (error) {
      console.error('Chat error:', error)
      setError(error instanceof Error ? error.message : 'Failed to send message')

      // Add error message to chat
      addMessage({
        role: 'assistant',
        content: 'Yo, something went wrong. Try again, dickhead.',
      })
    } finally {
      setLoading(false)
      setTyping(false)
    }
  }

  const handleVoiceTranscript = (transcript: string) => {
    // Voice transcript is handled in InputBar component
    // This is just for any additional processing if needed
    console.log('Voice transcript:', transcript)
  }

  const handleClearChat = () => {
    clearChat()
    stop() // Stop any playing audio
    setError(null)
  }

  const handleRetry = () => {
    const lastUserMessage = [...messages].reverse().find(msg => msg.role === 'user')
    if (lastUserMessage) {
      sendMessage(lastUserMessage.content)
    }
  }

  return (
    <div className={cn('flex flex-col h-full bg-white', className)}>
      {/* Header */}
      {showHeader && (
        <div className="flex items-center justify-between p-4 border-b bg-eagles-green text-white">
          <div className="flex items-center space-x-3">
            <div className="text-2xl">🦅</div>
            <div>
              <h1 className="font-bold text-lg">JAWN-GPT</h1>
              <p className="text-sm text-eagles-green-light">
                Talk or Type - Your Obnoxiously Philly AI
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Voice toggle */}
            <Button
              size="sm"
              variant="ghost"
              onClick={toggleAutoPlay}
              className="text-white hover:bg-white/20"
              title={autoPlayVoice ? 'Disable voice responses' : 'Enable voice responses'}
            >
              {autoPlayVoice ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </Button>

            {/* Voice type indicator */}
            <div className="flex items-center space-x-1 text-xs text-eagles-green-light">
              <span>{useElevenLabs ? 'ElevenLabs' : 'Web Speech'}</span>
              <VoiceVisualizer size="sm" color="green" />
            </div>

            {/* Clear chat */}
            <Button
              size="sm"
              variant="ghost"
              onClick={handleClearChat}
              className="text-white hover:bg-white/20"
              title="Clear chat"
            >
              <RefreshCw size={18} />
            </Button>
          </div>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          // Welcome message
          <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-md">
              <div className="text-6xl mb-4">🦅</div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                Welcome to Jawn-GPT!
              </h2>
              <p className="text-gray-600 mb-4">
                {welcomeMessage}
              </p>
              <div className="text-sm text-gray-500">
                💡 Try saying: "What's the best cheesesteak spot in Philly?"
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                  🦅
                </div>
                <div className="bg-gray-100 rounded-lg px-4 py-2">
                  <div className="flex items-center space-x-1">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                    </div>
                    <span className="text-sm text-gray-500 ml-2">Jawn is typing...</span>
                  </div>
                </div>
              </div>
            )}

            {/* Error message */}
            {error && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                  ⚠️
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-2 max-w-[80%]">
                  <p className="text-red-800 text-sm">{error}</p>
                  <div className="mt-2">
                    <Button size="xs" variant="outline" onClick={handleRetry}>
                      Try Again
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Scroll anchor */}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input area */}
      <div className="border-t p-4">
        <InputBar
          onSendMessage={sendMessage}
          onVoiceTranscript={handleVoiceTranscript}
          disabled={isLoading || isTyping}
          placeholder="Type your message or hold the microphone to speak..."
        />
      </div>

      {/* Audio player */}
      {showAudioPlayer && <AudioPlayer position="fixed" autoHide={true} />}
    </div>
  )
}
