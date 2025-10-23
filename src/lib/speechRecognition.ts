import './types/speech'

export interface SpeechRecognitionConfig {
  lang?: string
  continuous?: boolean
  interimResults?: boolean
  maxAlternatives?: number
}

export interface SpeechRecognitionState {
  isListening: boolean
  transcript: string
  interimTranscript: string
  error: string | null
  isSupported: boolean
}

export class SpeechRecognitionManager {
  private recognition: any = null
  private state: SpeechRecognitionState = {
    isListening: false,
    transcript: '',
    interimTranscript: '',
    error: null,
    isSupported: false,
  }
  private onStateChange?: (state: SpeechRecognitionState) => void
  private silenceTimeout: NodeJS.Timeout | null = null
  private readonly SILENCE_THRESHOLD = 3000 // 3 seconds of silence

  constructor(config: SpeechRecognitionConfig = {}) {
    this.checkSupport()
    if (this.state.isSupported) {
      this.initializeRecognition(config)
    }
  }

  private checkSupport(): void {
    const SpeechRecognitionAPI =
      window.SpeechRecognition || (window as any).webkitSpeechRecognition

    this.state.isSupported = !!SpeechRecognitionAPI

    if (!this.state.isSupported) {
      this.state.error = 'Speech recognition not supported in this browser'
    }
  }

  private initializeRecognition(config: SpeechRecognitionConfig): void {
    const SpeechRecognitionAPI =
      window.SpeechRecognition || (window as any).webkitSpeechRecognition

    if (!SpeechRecognitionAPI) return

    this.recognition = new (SpeechRecognitionAPI as any)()

    this.recognition.continuous = config.continuous ?? false
    this.recognition.interimResults = config.interimResults ?? true
    this.recognition.lang = config.lang ?? 'en-US'
    this.recognition.maxAlternatives = config.maxAlternatives ?? 1

    this.setupEventHandlers()
  }

  private setupEventHandlers(): void {
    if (!this.recognition) return

    this.recognition.onstart = () => {
      this.state.isListening = true
      this.state.error = null
      this.resetSilenceTimeout()
      this.notifyStateChange()
    }

    this.recognition.onresult = (event: any) => {
      this.resetSilenceTimeout()

      let finalTranscript = ''
      let interimTranscript = ''

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i]
        const transcript = result[0].transcript

        if (result.isFinal) {
          finalTranscript += transcript
        } else {
          interimTranscript += transcript
        }
      }

      this.state.transcript = finalTranscript
      this.state.interimTranscript = interimTranscript
      this.notifyStateChange()
    }

    this.recognition.onend = () => {
      this.state.isListening = false
      this.clearSilenceTimeout()
      this.notifyStateChange()
    }

    this.recognition.onerror = (event: any) => {
      this.state.isListening = false
      this.state.error = `Speech recognition error: ${event.error}`
      this.clearSilenceTimeout()
      this.notifyStateChange()
    }

    this.recognition.onaudiostart = () => {
      this.resetSilenceTimeout()
    }

    this.recognition.onaudioend = () => {
      // Auto-stop after silence
      this.scheduleAutoStop()
    }
  }

  private resetSilenceTimeout(): void {
    this.clearSilenceTimeout()
    this.scheduleAutoStop()
  }

  private scheduleAutoStop(): void {
    this.silenceTimeout = setTimeout(() => {
      if (this.state.isListening) {
        this.stop()
      }
    }, this.SILENCE_THRESHOLD)
  }

  private clearSilenceTimeout(): void {
    if (this.silenceTimeout) {
      clearTimeout(this.silenceTimeout)
      this.silenceTimeout = null
    }
  }

  private notifyStateChange(): void {
    this.onStateChange?.(this.state)
  }

  public start(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.state.isSupported) {
        reject(new Error('Speech recognition not supported'))
        return
      }

      if (!this.recognition) {
        reject(new Error('Speech recognition not initialized'))
        return
      }

      if (this.state.isListening) {
        resolve()
        return
      }

      try {
        this.state.transcript = ''
        this.state.interimTranscript = ''
        this.state.error = null
        this.recognition.start()
        resolve()
      } catch (error) {
        reject(error)
      }
    })
  }

  public stop(): void {
    if (this.recognition && this.state.isListening) {
      this.recognition.stop()
    }
  }

  public abort(): void {
    if (this.recognition) {
      this.recognition.abort()
    }
    this.clearSilenceTimeout()
  }

  public getState(): SpeechRecognitionState {
    return { ...this.state }
  }

  public onStateChangeCallback(callback: (state: SpeechRecognitionState) => void): void {
    this.onStateChange = callback
  }

  public reset(): void {
    this.state.transcript = ''
    this.state.interimTranscript = ''
    this.state.error = null
    this.notifyStateChange()
  }

  public destroy(): void {
    this.abort()
    this.recognition = null
    this.onStateChange = undefined
  }
}

// Utility function to check browser support
export function isSpeechRecognitionSupported(): boolean {
  return !!(window.SpeechRecognition || (window as any).webkitSpeechRecognition)
}

// Utility function to request microphone permission
export async function requestMicrophonePermission(): Promise<boolean> {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    stream.getTracks().forEach(track => track.stop())
    return true
  } catch (error) {
    console.error('Microphone permission denied:', error)
    return false
  }
}

// Utility function to get available voices for TTS
export function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !window.speechSynthesis) {
    return []
  }

  return window.speechSynthesis.getVoices()
}

// Utility function to find the best voice for Philly accent
export function findBestVoice(preferredLang: string = 'en-US'): SpeechSynthesisVoice | null {
  const voices = getAvailableVoices()

  // Look for male voices first (more likely to sound authoritative/aggressive)
  const maleVoices = voices.filter(voice =>
    voice.lang.startsWith(preferredLang) &&
    (voice.name.toLowerCase().includes('male') ||
     voice.name.toLowerCase().includes('man') ||
     voice.name.toLowerCase().includes('david') ||
     voice.name.toLowerCase().includes('tom') ||
     voice.name.toLowerCase().includes('alex'))
  )

  if (maleVoices.length > 0) {
    return maleVoices[0]
  }

  // Fallback to any English voice
  const englishVoices = voices.filter(voice =>
    voice.lang.startsWith(preferredLang)
  )

  return englishVoices.length > 0 ? englishVoices[0] : null
}
