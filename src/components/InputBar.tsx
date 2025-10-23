'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useChatStore, useSpeechState } from '@/store/chatStore'
import { VoiceButton } from './VoiceButton'
import { Button } from './Button'

export interface InputBarProps {
  onSendMessage: (message: string) => void
  onVoiceTranscript?: (transcript: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
  maxLength?: number
}

export function InputBar({
  onSendMessage,
  onVoiceTranscript,
  disabled = false,
  placeholder = "Type your message or hold the microphone to speak...",
  className,
  maxLength = 1000,
}: InputBarProps) {
  const [message, setMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const { isListening, transcript, interimTranscript } = useSpeechState()
  const { addMessage, setTranscript, setInterimTranscript } = useChatStore()

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${textarea.scrollHeight}px`
    }
  }, [message])

  // Handle voice transcript
  useEffect(() => {
    if (transcript && !isListening) {
      setMessage(transcript)
      onVoiceTranscript?.(transcript)
      setTranscript('')
    }
  }, [transcript, isListening, onVoiceTranscript, setTranscript])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const textToSend = message.trim() || transcript.trim()
    if (!textToSend || disabled || isSubmitting) return

    setIsSubmitting(true)

    try {
      // Clear voice transcript after sending
      setTranscript('')
      setInterimTranscript('')

      // Send the message
      await onSendMessage(textToSend)

      // Clear input
      setMessage('')
    } catch (error) {
      console.error('Failed to send message:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e)
    }
  }

  const handleVoiceStart = () => {
    // Clear text input when starting voice
    if (message.trim()) {
      setMessage('')
    }
  }

  const handleVoiceStop = () => {
    // Voice transcript will be handled by useEffect
  }

  const displayText = transcript || interimTranscript || message
  const isVoiceActive = isListening || transcript || interimTranscript

  return (
    <form onSubmit={handleSubmit} className={cn('relative', className)}>
      <div className="flex items-end space-x-2">
        {/* Text input area */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isVoiceActive ? "Listening..." : placeholder}
            disabled={disabled || isSubmitting || isListening}
            maxLength={maxLength}
            rows={1}
            className={cn(
              'w-full resize-none rounded-lg border px-4 py-3 pr-12 text-sm',
              'focus:outline-none focus:ring-2 focus:ring-eagles-green focus:border-transparent',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              isListening && 'border-red-300 bg-red-50',
              isVoiceActive && 'border-eagles-green bg-eagles-green/5'
            )}
            style={{ minHeight: '48px', maxHeight: '120px' }}
            tabIndex={0}
          />

          {/* Character count */}
          {(message.length > maxLength * 0.8 || transcript.length > maxLength * 0.8) && (
            <div className="absolute bottom-1 right-3 text-xs text-gray-400">
              {message.length + transcript.length}/{maxLength}
            </div>
          )}

          {/* Voice indicator overlay */}
          {isVoiceActive && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-2 left-3 text-xs text-eagles-green font-medium">
                🎤 {isListening ? 'Listening...' : 'Voice input'}
              </div>
              {interimTranscript && (
                <div className="absolute bottom-2 left-3 right-3 text-xs text-gray-500 italic">
                  {interimTranscript}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Voice button */}
        <VoiceButton
          onTranscript={(transcript) => {
            setMessage(transcript)
            onVoiceTranscript?.(transcript)
          }}
          onStart={handleVoiceStart}
          onStop={handleVoiceStop}
          disabled={disabled || isSubmitting}
          size="md"
          className="flex-shrink-0"
          tabIndex={0}
        />

        {/* Send button */}
        <Button
          type="submit"
          disabled={disabled || isSubmitting || (!message.trim() && !transcript.trim())}
          loading={isSubmitting}
          className="flex-shrink-0"
          tabIndex={0}
        >
          {isSubmitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Send size={16} />
          )}
        </Button>
      </div>

      {/* Voice status indicator */}
      {isVoiceActive && (
        <div className="mt-2 flex items-center space-x-2 text-sm text-gray-600">
          <div className="flex items-center space-x-1">
            <div className={cn(
              'w-2 h-2 rounded-full',
              isListening ? 'bg-red-500 animate-pulse' : 'bg-eagles-green'
            )} />
            <span>
              {isListening
                ? 'Listening... Speak now or release to stop'
                : 'Voice input ready'
              }
            </span>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!isVoiceActive && (
        <div className="mt-2 text-xs text-gray-500 text-center">
          Hold the microphone button to speak, or type your message
        </div>
      )}
    </form>
  )
}
