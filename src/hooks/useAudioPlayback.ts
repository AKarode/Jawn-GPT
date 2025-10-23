import { useEffect, useRef, useCallback } from 'react'
import { useChatStore, useAudioSettings } from '@/store/chatStore'
import {
  ttsManager,
  speakText,
  stopSpeaking,
  isSpeaking,
  getAudioState,
  type AudioPlaybackState,
  type TTSConfig,
} from '@/lib/textToSpeech'

export interface UseAudioPlaybackOptions {
  autoPlay?: boolean
  useElevenLabs?: boolean
  onStart?: () => void
  onEnd?: () => void
  onError?: (error: string) => void
}

export function useAudioPlayback(options: UseAudioPlaybackOptions = {}) {
  const {
    autoPlay = true,
    useElevenLabs = false,
    onStart,
    onEnd,
    onError,
  } = options

  const audioQueueRef = useRef<string[]>([])
  const isProcessingRef = useRef(false)

  // Store actions and state
  const { setPlaying, stopAllAudio } = useChatStore()
  const { autoPlayVoice, useElevenLabs: storeElevenLabs } = useAudioSettings()

  // Update TTS manager settings when store settings change
  useEffect(() => {
    // This could be extended to update voice settings in real-time
  }, [useElevenLabs, autoPlayVoice])

  // Process audio queue
  const processQueue = useCallback(async () => {
    if (isProcessingRef.current || audioQueueRef.current.length === 0) {
      return
    }

    isProcessingRef.current = true

    while (audioQueueRef.current.length > 0) {
      const text = audioQueueRef.current.shift()
      if (text) {
        try {
          setPlaying(true)
          onStart?.()

          await speakText(text, useElevenLabs || storeElevenLabs)

          onEnd?.()
        } catch (error) {
          console.error('Audio playback error:', error)
          onError?.(error instanceof Error ? error.message : 'Audio playback failed')
        } finally {
          setPlaying(false)
        }
      }
    }

    isProcessingRef.current = false
  }, [useElevenLabs, storeElevenLabs, onStart, onEnd, onError, setPlaying])

  const playText = useCallback(async (text: string, config?: TTSConfig) => {
    if (!autoPlayVoice) return

    try {
      setPlaying(true)
      onStart?.()

      if (config) {
        // Use Web Speech API with custom config
        await ttsManager.speakWebSpeech(text, config)
      } else {
        await speakText(text, useElevenLabs || storeElevenLabs)
      }

      onEnd?.()
    } catch (error) {
      console.error('Audio playback error:', error)
      onError?.(error instanceof Error ? error.message : 'Audio playback failed')
    } finally {
      setPlaying(false)
    }
  }, [autoPlayVoice, useElevenLabs, storeElevenLabs, onStart, onEnd, onError, setPlaying])

  const playTextInQueue = useCallback((text: string) => {
    if (!autoPlayVoice) return

    audioQueueRef.current.push(text)
    processQueue()
  }, [autoPlayVoice, processQueue])

  const stop = useCallback(() => {
    stopSpeaking()
    stopAllAudio()
    audioQueueRef.current = []
    isProcessingRef.current = false
  }, [stopAllAudio])

  const pause = useCallback(() => {
    ttsManager.pause()
  }, [])

  const resume = useCallback(() => {
    ttsManager.resume()
  }, [])

  const getCurrentState = useCallback((): AudioPlaybackState => {
    return getAudioState()
  }, [])

  const isCurrentlyPlaying = useCallback((): boolean => {
    return isSpeaking()
  }, [])

  // Preload voices on mount
  useEffect(() => {
    ttsManager.preloadVoices().catch(console.error)
  }, [])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop()
    }
  }, [stop])

  return {
    playText,
    playTextInQueue,
    stop,
    pause,
    resume,
    getCurrentState,
    isCurrentlyPlaying,
    isSupported: typeof window !== 'undefined' && (('speechSynthesis' in window) || ('webkitSpeechSynthesis' in window)),
  }
}

// Re-export useAudioSettings from store
export { useAudioSettings } from '@/store/chatStore'
