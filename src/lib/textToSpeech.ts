import './types/speech'

export interface TTSConfig {
  rate?: number
  pitch?: number
  volume?: number
  voice?: SpeechSynthesisVoice | null
}

export interface AudioPlaybackState {
  isPlaying: boolean
  isPaused: boolean
  currentTime: number
  duration: number
  error: string | null
}

// Use proper types from global declarations
type SpeechSynthesis = any
type SpeechSynthesisUtterance = any
type SpeechSynthesisVoice = any

export class TextToSpeechManager {
  private currentAudio: HTMLAudioElement | null = null
  private currentUtterance: SpeechSynthesisUtterance | null = null
  private isUsingElevenLabs = false
  private playbackQueue: string[] = []
  private isProcessingQueue = false

  // Web Speech API implementation
  public speakWebSpeech(text: string, config: TTSConfig = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (typeof window === 'undefined' || !(window as any).speechSynthesis) {
        reject(new Error('Text-to-speech not supported'))
        return
      }

      // Stop any current speech
      this.stop()

      const utterance = new SpeechSynthesisUtterance(text)

      // Apply Philly-style configuration
      utterance.rate = config.rate ?? 1.1 // Slightly faster for Philly energy
      utterance.pitch = config.pitch ?? 0.9 // Slightly lower for masculine tone
      utterance.volume = config.volume ?? 1.0
      utterance.lang = 'en-US'

      // Try to find a good voice
      if (config.voice) {
        utterance.voice = config.voice
      } else {
        const bestVoice = this.findBestVoice()
        if (bestVoice) {
          utterance.voice = bestVoice
        }
      }

      utterance.onstart = () => {
        this.currentUtterance = utterance
      }

      utterance.onend = () => {
        this.currentUtterance = null
        resolve()
      }

      utterance.onerror = (error) => {
        this.currentUtterance = null
        reject(new Error(`TTS error: ${error.error}`))
      }

      // Speak the text
      (window as any).speechSynthesis.speak(utterance)
    })
  }

  // ElevenLabs implementation
  public async speakElevenLabs(text: string): Promise<void> {
    try {
      const response = await fetch('/api/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        if (errorData.fallback) {
          // Fallback to Web Speech API
          this.isUsingElevenLabs = false
          return this.speakWebSpeech(text)
        }
        throw new Error(errorData.error || 'ElevenLabs API error')
      }

      // Create audio from response
      const audioBlob = await response.blob()
      const audioUrl = URL.createObjectURL(audioBlob)
      const audio = new Audio(audioUrl)

      this.currentAudio = audio
      this.isUsingElevenLabs = true

      return new Promise((resolve, reject) => {
        if (!this.currentAudio) {
          reject(new Error('Audio element not available'))
          return
        }

        this.currentAudio.onended = () => {
          URL.revokeObjectURL(audioUrl)
          this.currentAudio = null
          this.isUsingElevenLabs = false
          resolve()
        }

        this.currentAudio.onerror = () => {
          URL.revokeObjectURL(audioUrl)
          this.currentAudio = null
          this.isUsingElevenLabs = false
          reject(new Error('Audio playback error'))
        }

        this.currentAudio.play().catch(reject)
      })

    } catch (error) {
      this.isUsingElevenLabs = false
      // Fallback to Web Speech API
      return this.speakWebSpeech(text)
    }
  }

  // Main speak function that chooses the best method
  public async speak(text: string, useElevenLabs: boolean = false): Promise<void> {
    if (useElevenLabs && process.env.ELEVENLABS_API_KEY) {
      return this.speakElevenLabs(text)
    } else {
      return this.speakWebSpeech(text)
    }
  }

  // Queue management for rapid messages
  public addToQueue(text: string, useElevenLabs: boolean = false): void {
    this.playbackQueue.push(text)
    this.processQueue(useElevenLabs)
  }

  private async processQueue(useElevenLabs: boolean = false): Promise<void> {
    if (this.isProcessingQueue || this.playbackQueue.length === 0) {
      return
    }

    this.isProcessingQueue = true

    while (this.playbackQueue.length > 0) {
      const text = this.playbackQueue.shift()
      if (text) {
        try {
          await this.speak(text, useElevenLabs)
        } catch (error) {
          console.error('Error playing queued audio:', error)
        }
      }
    }

    this.isProcessingQueue = false
  }

  // Control methods
  public stop(): void {
    // Stop Web Speech API
    if (typeof window !== 'undefined' && (window as any).speechSynthesis) {
      (window as any).speechSynthesis.cancel()
    }
    this.currentUtterance = null

    // Stop HTML5 audio
    if (this.currentAudio) {
      this.currentAudio.pause()
      this.currentAudio.currentTime = 0
      this.currentAudio = null
    }
    this.isUsingElevenLabs = false

    // Clear queue
    this.playbackQueue = []
    this.isProcessingQueue = false
  }

  public pause(): void {
    if (typeof window !== 'undefined' && (window as any).speechSynthesis) {
      (window as any).speechSynthesis.pause()
    }
    if (this.currentAudio) {
      this.currentAudio.pause()
    }
  }

  public resume(): void {
    if (typeof window !== 'undefined' && (window as any).speechSynthesis) {
      (window as any).speechSynthesis.resume()
    }
    if (this.currentAudio) {
      this.currentAudio.play()
    }
  }

  public isSpeaking(): boolean {
    if (typeof window === 'undefined') return false

    return (
      ((window as any).speechSynthesis && (window as any).speechSynthesis.speaking) ||
      (this.currentAudio && !this.currentAudio.paused)
    )
  }

  public getCurrentState(): AudioPlaybackState {
    let currentTime = 0
    let duration = 0
    let isPlaying = false
    let isPaused = false

    if (this.currentAudio) {
      isPlaying = !this.currentAudio.paused
      isPaused = this.currentAudio.paused
      currentTime = this.currentAudio.currentTime
      duration = this.currentAudio.duration
    } else if (typeof window !== 'undefined' && (window as any).speechSynthesis) {
      isPlaying = (window as any).speechSynthesis.speaking
      isPaused = (window as any).speechSynthesis.paused
    }

    return {
      isPlaying,
      isPaused,
      currentTime,
      duration,
      error: null,
    }
  }

  private findBestVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !(window as any).speechSynthesis) {
      return null
    }

    const voices = (window as any).speechSynthesis.getVoices()

    // Look for male voices first (more likely to sound authoritative)
    const maleVoices = voices.filter((voice: SpeechSynthesisVoice) =>
      voice.lang.startsWith('en') &&
      (voice.name.toLowerCase().includes('male') ||
       voice.name.toLowerCase().includes('man') ||
       voice.name.toLowerCase().includes('david') ||
       voice.name.toLowerCase().includes('tom') ||
       voice.name.toLowerCase().includes('alex') ||
       voice.name.toLowerCase().includes('daniel'))
    )

    if (maleVoices.length > 0) {
      return maleVoices[0]
    }

    // Fallback to any English voice
    const englishVoices = voices.filter((voice: SpeechSynthesisVoice) =>
      voice.lang.startsWith('en')
    )

    return englishVoices.length > 0 ? englishVoices[0] : null
  }

  // Utility to preload voices
  public async preloadVoices(): Promise<void> {
    if (typeof window === 'undefined' || !(window as any).speechSynthesis) {
      return
    }

    return new Promise((resolve) => {
      const voices = (window as any).speechSynthesis.getVoices()
      if (voices.length > 0) {
        resolve()
        return
      }

      // Some browsers don't support addEventListener on speechSynthesis
      const handleVoicesChanged = () => {
        try {
          if ((window as any).speechSynthesis.removeEventListener) {
            (window as any).speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged)
          }
        } catch (e) {
          // Ignore errors
        }
        resolve()
      }

      try {
        if ((window as any).speechSynthesis.addEventListener) {
          (window as any).speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged)
        } else {
          // Fallback: just resolve immediately
          resolve()
        }
      } catch (e) {
        // If addEventListener doesn't exist, just resolve
        resolve()
      }

      // Force loading of voices
      (window as any).speechSynthesis.getVoices()
    })
  }
}

// Utility functions
export function isTextToSpeechSupported(): boolean {
  return typeof window !== 'undefined' && !!(window as any).speechSynthesis
}

export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !(window as any).speechSynthesis) {
    return []
  }
  return (window as any).speechSynthesis.getVoices()
}

// Create a singleton instance
export const ttsManager = new TextToSpeechManager()

// Convenience functions
export const speakText = (text: string, useElevenLabs: boolean = false): Promise<void> => {
  return ttsManager.speak(text, useElevenLabs)
}

export const stopSpeaking = (): void => {
  ttsManager.stop()
}

export const isSpeaking = (): boolean => {
  return ttsManager.isSpeaking()
}

export const getAudioState = (): AudioPlaybackState => {
  return ttsManager.getCurrentState()
}
