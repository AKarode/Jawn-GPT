'use client'

import { useState, useEffect } from 'react'
import { Mic, MicOff, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useVoiceState, useSpeechState } from '@/store/chatStore'
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition'

export interface VoiceButtonProps {
  onTranscript?: (transcript: string) => void
  onStart?: () => void
  onStop?: () => void
  className?: string
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  variant?: 'default' | 'outline' | 'ghost'
}

export function VoiceButton({
  onTranscript,
  onStart,
  onStop,
  className,
  disabled = false,
  size = 'md',
  variant = 'default',
}: VoiceButtonProps) {
  const [isPressed, setIsPressed] = useState(false)
  const [hasPermission, setHasPermission] = useState<boolean | null>(null)
  const [isClient, setIsClient] = useState(false)

  const { isListening, isRecording } = useVoiceState()
  const { speechError } = useSpeechState()

  const { startListening, stopListening, isSupported } = useSpeechRecognition({
    onTranscript: (transcript) => {
      onTranscript?.(transcript)
    },
    onError: (error) => {
      console.error('Speech recognition error:', error)
      setHasPermission(false)
    },
  })

  // Handle client-side rendering - MUST be before any conditional returns
  useEffect(() => {
    setIsClient(true)
  }, [])

  // Check microphone permission on mount - MUST be before any conditional returns
  useEffect(() => {
    if (!isClient) return

    const checkPermission = async () => {
      if ('permissions' in navigator) {
        try {
          const permission = await navigator.permissions.query({ name: 'microphone' as PermissionName })
          setHasPermission(permission.state === 'granted')

          permission.addEventListener('change', () => {
            setHasPermission(permission.state === 'granted')
          })
        } catch (error) {
          // Fallback: assume permission not granted
          setHasPermission(null)
        }
      }
    }

    checkPermission()
  }, [isClient])

  // Size variants - defined early to avoid hoisting issues
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  }

  // Variant classes
  const variantClasses = {
    default: 'bg-eagles-green hover:bg-eagles-green-dark text-white border-eagles-green',
    outline: 'border-eagles-green text-eagles-green hover:bg-eagles-green hover:text-white',
    ghost: 'text-eagles-green hover:bg-eagles-green/10',
  }

  // State classes
  const getStateClasses = () => {
    if (!isSupported) {
      return 'opacity-50 cursor-not-allowed'
    }

    if (disabled) {
      return 'opacity-50 cursor-not-allowed'
    }

    if (isListening) {
      return 'bg-red-500 hover:bg-red-600 text-white animate-pulse border-red-500'
    }

    if (isRecording) {
      return 'bg-red-600 text-white border-red-600'
    }

    if (speechError) {
      return 'bg-red-100 text-red-600 border-red-300 hover:bg-red-200'
    }

    return ''
  }

  const handleMouseDown = async () => {
    if (disabled || !isSupported) return

    setIsPressed(true)

    try {
      if (!isListening) {
        await startListening()
        onStart?.()
      } else {
        stopListening()
        onStop?.()
      }
    } catch (error) {
      console.error('Voice button error:', error)
      setHasPermission(false)
    }
  }

  const handleMouseUp = () => {
    setIsPressed(false)

    if (isListening) {
      stopListening()
      onStop?.()
    }
  }

  // Handle mouse leave (in case user drags outside)
  const handleMouseLeave = () => {
    if (isPressed && isListening) {
      stopListening()
      onStop?.()
    }
    setIsPressed(false)
  }

  // Handle server-side rendering - don't show unsupported state immediately
  if (!isClient) {
    return (
      <button
        className={cn(
          'flex items-center justify-center rounded-full border-2 transition-all duration-200 active:scale-95',
          sizeClasses[size],
          variantClasses[variant],
          className
        )}
        disabled={disabled}
        title="Loading voice capabilities..."
        aria-label="Voice input"
      >
        <Mic
          size={size === 'sm' ? 16 : size === 'md' ? 20 : 24}
        />
      </button>
    )
  }

  // Show error state if no permission
  if (hasPermission === false) {
    return (
      <button
        className={cn(
          'flex items-center justify-center rounded-full border-2 transition-all duration-200',
          sizeClasses[size],
          variantClasses[variant],
          'bg-red-50 text-red-500 border-red-200 hover:bg-red-100',
          className
        )}
        disabled
        title="Microphone access denied. Please allow microphone access in your browser settings."
      >
        <MicOff size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} />
      </button>
    )
  }

  // Show unsupported state
  if (!isSupported) {
    return (
      <button
        className={cn(
          'flex items-center justify-center rounded-full border-2 transition-all duration-200',
          sizeClasses[size],
          variantClasses[variant],
          'opacity-50 cursor-not-allowed',
          className
        )}
        disabled
        title="Speech recognition not supported in this browser"
      >
        <MicOff size={size === 'sm' ? 16 : size === 'md' ? 20 : 24} />
      </button>
    )
  }

  return (
    <button
      className={cn(
        'flex items-center justify-center rounded-full border-2 transition-all duration-200 active:scale-95',
        sizeClasses[size],
        variantClasses[variant],
        getStateClasses(),
        className
      )}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onTouchStart={(e) => {
        e.preventDefault()
        handleMouseDown()
      }}
      onTouchEnd={(e) => {
        e.preventDefault()
        handleMouseUp()
      }}
      disabled={disabled || !isSupported}
      title={
        !isSupported
          ? 'Speech recognition not supported in this browser'
          : isListening
          ? 'Listening... Release to stop'
          : disabled
          ? 'Voice input disabled'
          : 'Hold to speak'
      }
      aria-label={
        !isSupported
          ? 'Speech recognition not available'
          : isListening
          ? 'Stop voice input'
          : 'Start voice input'
      }
    >
      {isListening ? (
        <Loader2
          size={size === 'sm' ? 16 : size === 'md' ? 20 : 24}
          className="animate-spin"
        />
      ) : (
        <Mic
          size={size === 'sm' ? 16 : size === 'md' ? 20 : 24}
        />
      )}
    </button>
  )
}
