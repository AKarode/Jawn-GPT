import { useEffect, useRef, useCallback } from 'react'
import { useChatStore } from '@/store/chatStore'
import {
  SpeechRecognitionManager,
  type SpeechRecognitionConfig,
  type SpeechRecognitionState,
  requestMicrophonePermission,
  isSpeechRecognitionSupported,
} from '@/lib/speechRecognition'

export interface UseSpeechRecognitionOptions extends SpeechRecognitionConfig {
  onTranscript?: (transcript: string) => void
  onInterimTranscript?: (transcript: string) => void
  onError?: (error: string) => void
  autoStart?: boolean
  continuous?: boolean
}

export function useSpeechRecognition(options: UseSpeechRecognitionOptions = {}) {
  const managerRef = useRef<SpeechRecognitionManager | null>(null)
  const {
    onTranscript,
    onInterimTranscript,
    onError,
    autoStart = false,
    continuous = false,
    ...config
  } = options

  // Store actions
  const {
    setListening,
    setTranscript,
    setInterimTranscript,
    setSpeechError,
    resetTranscript,
  } = useChatStore()

  // Initialize speech recognition manager
  useEffect(() => {
    if (typeof window === 'undefined') return

    if (!managerRef.current) {
      managerRef.current = new SpeechRecognitionManager({
        continuous,
        interimResults: true,
        lang: 'en-US',
        maxAlternatives: 1,
        ...config,
      })

      // Set up state change callback
      managerRef.current.onStateChangeCallback((state: SpeechRecognitionState) => {
        setListening(state.isListening)
        setTranscript(state.transcript)
        setInterimTranscript(state.interimTranscript)
        setSpeechError(state.error)

        // Call user callbacks
        if (state.transcript && onTranscript) {
          onTranscript(state.transcript)
        }
        if (state.interimTranscript && onInterimTranscript) {
          onInterimTranscript(state.interimTranscript)
        }
        if (state.error && onError) {
          onError(state.error)
        }
      })
    }

    return () => {
      if (managerRef.current) {
        managerRef.current.destroy()
        managerRef.current = null
      }
    }
  }, [config, continuous, onTranscript, onInterimTranscript, onError, setListening, setTranscript, setInterimTranscript, setSpeechError])

  // Auto-start if requested
  useEffect(() => {
    if (autoStart && managerRef.current) {
      startListening()
    }
  }, [autoStart])

  const startListening = useCallback(async () => {
    if (!managerRef.current) return

    try {
      // Request microphone permission if needed
      const hasPermission = await requestMicrophonePermission()
      if (!hasPermission) {
        setSpeechError('Microphone permission denied')
        return
      }

      await managerRef.current.start()
    } catch (error) {
      console.error('Failed to start speech recognition:', error)
      setSpeechError(error instanceof Error ? error.message : 'Failed to start speech recognition')
    }
  }, [setSpeechError])

  const stopListening = useCallback(() => {
    if (managerRef.current) {
      managerRef.current.stop()
    }
  }, [])

  const abortListening = useCallback(() => {
    if (managerRef.current) {
      managerRef.current.abort()
    }
  }, [])

  const reset = useCallback(() => {
    if (managerRef.current) {
      managerRef.current.reset()
    }
    resetTranscript()
  }, [resetTranscript])

  const getState = useCallback((): SpeechRecognitionState | null => {
    return managerRef.current?.getState() || null
  }, [])

  const isSupported = useCallback(() => {
    return typeof window !== 'undefined' && isSpeechRecognitionSupported()
  }, [])

  return {
    startListening,
    stopListening,
    abortListening,
    reset,
    getState,
    isSupported: isSupported(),
  }
}
