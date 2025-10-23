'use client'

import { useState } from 'react'
import { Copy, Volume2, VolumeX, Play, Pause, Square } from 'lucide-react'
import { cn } from '@/lib/utils'
import { formatTimestamp } from '@/lib/utils'
import { useChatStore, type Message } from '@/store/chatStore'
import { useAudioPlayback } from '@/hooks/useAudioPlayback'
import { VoiceVisualizer } from './VoiceVisualizer'
import { Button } from './Button'

export interface MessageBubbleProps {
  message: Message
  showAvatar?: boolean
  showTimestamp?: boolean
  className?: string
}

export function MessageBubble({
  message,
  showAvatar = true,
  showTimestamp = true,
  className,
}: MessageBubbleProps) {
  const [copied, setCopied] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)

  const { autoPlayVoice, currentlyPlayingMessageId } = useChatStore()
  const { playText, stop, getCurrentState } = useAudioPlayback()

  const isUser = message.role === 'user'
  const isAssistant = message.role === 'assistant'
  const isCurrentlyPlaying = currentlyPlayingMessageId === message.id

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy message:', error)
    }
  }

  const handlePlayAudio = async () => {
    if (isCurrentlyPlaying) {
      stop()
      setIsPlaying(false)
    } else {
      try {
        setIsPlaying(true)
        await playText(message.content)
        setIsPlaying(false)
      } catch (error) {
        console.error('Failed to play audio:', error)
        setIsPlaying(false)
      }
    }
  }

  const handleStopAudio = () => {
    stop()
    setIsPlaying(false)
  }

  return (
    <div
      className={cn(
        'flex gap-3 group',
        isUser ? 'flex-row-reverse' : 'flex-row',
        className
      )}
    >
      {/* Avatar */}
      {showAvatar && (
        <div className="flex-shrink-0">
          <div
            className={cn(
              'w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium',
              isUser
                ? 'bg-eagles-green text-white'
                : 'bg-gray-100 text-gray-600'
            )}
          >
            {isUser ? 'You' : '🦅'}
          </div>
        </div>
      )}

      {/* Message content */}
      <div
        className={cn(
          'flex-1 max-w-[80%]',
          isUser ? 'text-right' : 'text-left'
        )}
      >
        {/* Message bubble */}
        <div
          className={cn(
            'relative rounded-lg px-4 py-2 text-sm break-words',
            isUser
              ? 'bg-eagles-green text-white ml-auto'
              : 'bg-gray-100 text-gray-900'
          )}
        >
          <p className="whitespace-pre-wrap">{message.content}</p>

          {/* Voice visualizer for assistant messages */}
          {isAssistant && (
            <div className="absolute -bottom-1 left-4">
              <VoiceVisualizer size="sm" />
            </div>
          )}

          {/* Action buttons (shown on hover) */}
          <div
            className={cn(
              'absolute top-2 flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity',
              isUser ? 'left-2' : 'right-2'
            )}
          >
            {/* Copy button */}
            <Button
              size="xs"
              variant="ghost"
              onClick={handleCopy}
              className={cn(
                'h-6 w-6 p-0',
                isUser ? 'hover:bg-white/20' : 'hover:bg-gray-200'
              )}
            >
              <Copy size={12} />
            </Button>

            {/* Play audio button (only for assistant messages) */}
            {isAssistant && (
              <Button
                size="xs"
                variant="ghost"
                onClick={isCurrentlyPlaying ? handleStopAudio : handlePlayAudio}
                className={cn(
                  'h-6 w-6 p-0',
                  isUser ? 'hover:bg-white/20' : 'hover:bg-gray-200'
                )}
              >
                {isCurrentlyPlaying ? (
                  <Square size={12} />
                ) : (
                  <Volume2 size={12} />
                )}
              </Button>
            )}
          </div>
        </div>

        {/* Timestamp and copy feedback */}
        <div
          className={cn(
            'flex items-center mt-1 text-xs text-gray-500',
            isUser ? 'justify-end' : 'justify-start'
          )}
        >
          {showTimestamp && (
            <span>{formatTimestamp(message.timestamp)}</span>
          )}

          {copied && (
            <span className="ml-2 text-eagles-green font-medium">
              Copied!
            </span>
          )}

          {isCurrentlyPlaying && (
            <div className="ml-2 flex items-center space-x-1">
              <span className="text-eagles-green font-medium">Playing</span>
              <VoiceVisualizer size="sm" />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// Compact version for message history
export function CompactMessageBubble({ message, className }: { message: Message; className?: string }) {
  return (
    <div className={cn('flex items-center space-x-2 text-sm', className)}>
      <span className="text-gray-500">
        {message.role === 'user' ? 'You:' : 'Jawn:'}
      </span>
      <span className="text-gray-700 truncate max-w-[200px]">
        {message.content}
      </span>
      <span className="text-gray-400 text-xs">
        {formatTimestamp(message.timestamp)}
      </span>
    </div>
  )
}
