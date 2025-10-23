'use client'

import { useState, useEffect } from 'react'
import { Play, Pause, Square, Volume2, VolumeX, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAudioPlayback, useAudioSettings } from '@/hooks/useAudioPlayback'
import { VoiceVisualizer } from './VoiceVisualizer'
import { Button } from './Button'

export interface AudioPlayerProps {
  className?: string
  compact?: boolean
  showSettings?: boolean
  position?: 'fixed' | 'relative' | 'absolute'
  autoHide?: boolean
}

export function AudioPlayer({
  className,
  compact = false,
  showSettings = true,
  position = 'fixed',
  autoHide = true,
}: AudioPlayerProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [showSettingsPanel, setShowSettingsPanel] = useState(false)

  const {
    playText,
    stop,
    pause,
    resume,
    getCurrentState,
    isCurrentlyPlaying,
  } = useAudioPlayback()

  const {
    autoPlayVoice,
    useElevenLabs,
    voiceSpeed,
    voicePitch,
    toggleAutoPlay,
    setUseElevenLabs,
    setVoiceSpeed,
    setVoicePitch,
  } = useAudioSettings()

  const audioState = getCurrentState()
  const isPlaying = isCurrentlyPlaying()

  // Auto-hide logic
  useEffect(() => {
    if (autoHide) {
      if (isPlaying) {
        setIsVisible(true)
      } else {
        const timer = setTimeout(() => {
          setIsVisible(false)
        }, 2000) // Hide after 2 seconds of no audio
        return () => clearTimeout(timer)
      }
    } else {
      setIsVisible(true)
    }
  }, [isPlaying, autoHide])

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return // Don't interfere with input fields
      }

      switch (event.key) {
        case ' ':
          event.preventDefault()
          if (isPlaying) {
            pause()
          } else {
            resume()
          }
          break
        case 'Escape':
          if (isPlaying) {
            stop()
          }
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isPlaying, pause, resume, stop])

  const handlePlayPause = () => {
    if (isPlaying) {
      pause()
    } else {
      resume()
    }
  }

  const handleStop = () => {
    stop()
  }

  const positionClasses = {
    fixed: 'fixed bottom-4 right-4 z-50',
    relative: 'relative',
    absolute: 'absolute bottom-4 right-4',
  }

  if (!isVisible && autoHide) {
    return null
  }

  if (compact) {
    return (
      <div
        className={cn(
          'flex items-center space-x-2 bg-white rounded-lg shadow-lg border p-2',
          positionClasses[position],
          className
        )}
      >
        <VoiceVisualizer size="sm" />

        <div className="flex items-center space-x-1">
          <Button
            size="sm"
            variant="ghost"
            onClick={handlePlayPause}
            disabled={!isPlaying && !audioState.isPaused}
          >
            {isPlaying ? (
              <Pause size={16} />
            ) : (
              <Play size={16} />
            )}
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onClick={handleStop}
            disabled={!isPlaying}
          >
            <Square size={16} />
          </Button>
        </div>

        {showSettings && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowSettingsPanel(!showSettingsPanel)}
          >
            <Settings size={16} />
          </Button>
        )}
      </div>
    )
  }

  return (
    <>
      <div
        className={cn(
          'bg-white rounded-lg shadow-lg border p-4 min-w-[300px]',
          positionClasses[position],
          className
        )}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <Volume2 size={20} className="text-eagles-green" />
            <span className="font-medium text-sm">Audio Player</span>
          </div>

          <VoiceVisualizer size="sm" />
        </div>

        <div className="flex items-center space-x-2 mb-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handlePlayPause}
            disabled={!isPlaying && !audioState.isPaused}
          >
            {isPlaying ? (
              <>
                <Pause size={16} className="mr-1" />
                Pause
              </>
            ) : (
              <>
                <Play size={16} className="mr-1" />
                Play
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleStop}
            disabled={!isPlaying}
          >
            <Square size={16} className="mr-1" />
            Stop
          </Button>
        </div>

        {/* Progress bar */}
        {audioState.duration > 0 && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>{formatTime(audioState.currentTime)}</span>
              <span>{formatTime(audioState.duration)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-eagles-green h-2 rounded-full transition-all duration-100"
                style={{
                  width: `${(audioState.currentTime / audioState.duration) * 100}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Settings */}
        {showSettings && (
          <div className="space-y-3 pt-3 border-t">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Auto-play voice</span>
              <button
                onClick={toggleAutoPlay}
                className={cn(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  autoPlayVoice ? 'bg-eagles-green' : 'bg-gray-200'
                )}
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    autoPlayVoice ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">ElevenLabs voice</span>
              <button
                onClick={() => setUseElevenLabs(!useElevenLabs)}
                className={cn(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                  useElevenLabs ? 'bg-eagles-green' : 'bg-gray-200'
                )}
              >
                <span
                  className={cn(
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    useElevenLabs ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Speed: {voiceSpeed.toFixed(1)}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={voiceSpeed}
                  onChange={(e) => setVoiceSpeed(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div>
                <label className="text-xs text-gray-500 mb-1 block">
                  Pitch: {(voicePitch * 100).toFixed(0)}%
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={voicePitch}
                  onChange={(e) => setVoicePitch(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* Status indicator */}
        <div className="flex items-center justify-between text-xs text-gray-500 mt-3 pt-3 border-t">
          <span>
            {isPlaying ? 'Playing' : audioState.isPaused ? 'Paused' : 'Ready'}
          </span>
          <span>
            {useElevenLabs ? 'ElevenLabs' : 'Web Speech API'}
          </span>
        </div>
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="fixed bottom-20 right-4 text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
        Space: Play/Pause • Esc: Stop
      </div>
    </>
  )
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}
