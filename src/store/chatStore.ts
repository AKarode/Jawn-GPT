import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
  isPlaying?: boolean
  audioUrl?: string
}

export interface ChatState {
  // Messages
  messages: Message[]
  conversationHistory: Message[]

  // Loading states
  isLoading: boolean
  isTyping: boolean

  // Voice states
  isListening: boolean
  isPlaying: boolean
  isRecording: boolean
  autoPlayVoice: boolean
  currentlyPlayingMessageId: string | null

  // Voice recognition
  transcript: string
  interimTranscript: string
  speechError: string | null

  // TTS preferences
  useElevenLabs: boolean
  voiceSpeed: number
  voicePitch: number

  // Settings
  theme: 'light' | 'dark' | 'system'
  showVoiceControls: boolean

  // Actions
  addMessage: (message: Omit<Message, 'id' | 'timestamp'>) => void
  updateMessage: (id: string, updates: Partial<Message>) => void
  clearChat: () => void

  // Loading actions
  setLoading: (loading: boolean) => void
  setTyping: (typing: boolean) => void

  // Voice actions
  setListening: (listening: boolean) => void
  setPlaying: (playing: boolean, messageId?: string) => void
  setRecording: (recording: boolean) => void
  toggleAutoPlay: () => void

  // Speech recognition actions
  setTranscript: (transcript: string) => void
  setInterimTranscript: (transcript: string) => void
  setSpeechError: (error: string | null) => void
  resetTranscript: () => void

  // TTS actions
  setUseElevenLabs: (useElevenLabs: boolean) => void
  setVoiceSpeed: (speed: number) => void
  setVoicePitch: (pitch: number) => void

  // Settings actions
  setTheme: (theme: 'light' | 'dark' | 'system') => void
  setShowVoiceControls: (show: boolean) => void

  // Utility actions
  getLastMessages: (count: number) => Message[]
  getConversationHistory: () => Message[]
  stopAllAudio: () => void
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      // Initial state
      messages: [],
      conversationHistory: [],
      isLoading: false,
      isTyping: false,
      isListening: false,
      isPlaying: false,
      isRecording: false,
      autoPlayVoice: true,
      currentlyPlayingMessageId: null,
      transcript: '',
      interimTranscript: '',
      speechError: null,
      useElevenLabs: false,
      voiceSpeed: 1.1,
      voicePitch: 0.9,
      theme: 'system',
      showVoiceControls: true,

      // Message actions
      addMessage: (message) => set((state) => ({
        messages: [...state.messages, {
          ...message,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
        }],
        conversationHistory: [...state.conversationHistory, {
          ...message,
          id: crypto.randomUUID(),
          timestamp: Date.now(),
        }].slice(-50), // Keep last 50 messages in history
      })),

      updateMessage: (id, updates) => set((state) => ({
        messages: state.messages.map(msg =>
          msg.id === id ? { ...msg, ...updates } : msg
        ),
        conversationHistory: state.conversationHistory.map(msg =>
          msg.id === id ? { ...msg, ...updates } : msg
        ),
      })),

      clearChat: () => set({
        messages: [],
        conversationHistory: [],
        transcript: '',
        interimTranscript: '',
        speechError: null,
        currentlyPlayingMessageId: null,
        isPlaying: false,
      }),

      // Loading actions
      setLoading: (loading) => set({ isLoading: loading }),
      setTyping: (typing) => set({ isTyping: typing }),

      // Voice actions
      setListening: (listening) => set({ isListening: listening }),
      setPlaying: (playing, messageId) => set({
        isPlaying: playing,
        currentlyPlayingMessageId: playing ? messageId || null : null,
      }),
      setRecording: (recording) => set({ isRecording: recording }),
      toggleAutoPlay: () => set((state) => ({ autoPlayVoice: !state.autoPlayVoice })),

      // Speech recognition actions
      setTranscript: (transcript) => set({ transcript }),
      setInterimTranscript: (interimTranscript) => set({ interimTranscript }),
      setSpeechError: (error) => set({ speechError: error }),
      resetTranscript: () => set({
        transcript: '',
        interimTranscript: '',
        speechError: null,
      }),

      // TTS actions
      setUseElevenLabs: (useElevenLabs) => set({ useElevenLabs }),
      setVoiceSpeed: (speed) => set({ voiceSpeed: speed }),
      setVoicePitch: (pitch) => set({ voicePitch: pitch }),

      // Settings actions
      setTheme: (theme) => set({ theme }),
      setShowVoiceControls: (show) => set({ showVoiceControls: show }),

      // Utility actions
      getLastMessages: (count) => {
        const { messages } = get()
        return messages.slice(-count)
      },

      getConversationHistory: () => {
        const { conversationHistory } = get()
        return conversationHistory
      },

      stopAllAudio: () => set({
        isPlaying: false,
        currentlyPlayingMessageId: null,
      }),
    }),
    {
      name: 'jawn-gpt-chat',
      partialize: (state) => ({
        // Only persist certain state to avoid issues with audio elements
        autoPlayVoice: state.autoPlayVoice,
        useElevenLabs: state.useElevenLabs,
        voiceSpeed: state.voiceSpeed,
        voicePitch: state.voicePitch,
        theme: state.theme,
        showVoiceControls: state.showVoiceControls,
        conversationHistory: state.conversationHistory.slice(-20), // Keep last 20 for context
      }),
    }
  )
)

// Selectors for common state slices
export const useMessages = () => useChatStore((state) => state.messages)
export const useLoading = () => useChatStore((state) => state.isLoading)
export const useTyping = () => useChatStore((state) => state.isTyping)
export const useVoiceState = () => useChatStore((state) => ({
  isListening: state.isListening,
  isPlaying: state.isPlaying,
  isRecording: state.isRecording,
  autoPlayVoice: state.autoPlayVoice,
  currentlyPlayingMessageId: state.currentlyPlayingMessageId,
}))
export const useSpeechState = () => useChatStore((state) => ({
  isListening: state.isListening,
  transcript: state.transcript,
  interimTranscript: state.interimTranscript,
  speechError: state.speechError,
}))
export const useSettings = () => useChatStore((state) => ({
  theme: state.theme,
  showVoiceControls: state.showVoiceControls,
  useElevenLabs: state.useElevenLabs,
  voiceSpeed: state.voiceSpeed,
  voicePitch: state.voicePitch,
}))

// Audio settings specifically
export const useAudioSettings = () => useChatStore((state) => ({
  autoPlayVoice: state.autoPlayVoice,
  useElevenLabs: state.useElevenLabs,
  voiceSpeed: state.voiceSpeed,
  voicePitch: state.voicePitch,
  toggleAutoPlay: state.toggleAutoPlay,
  setUseElevenLabs: state.setUseElevenLabs,
  setVoiceSpeed: state.setVoiceSpeed,
  setVoicePitch: state.setVoicePitch,
}))
