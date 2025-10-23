'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { useAudioPlayback } from '@/hooks/useAudioPlayback'

export interface VoiceVisualizerProps {
  className?: string
  size?: 'sm' | 'md' | 'lg'
  color?: 'green' | 'blue' | 'purple' | 'red'
  showWhenListening?: boolean
  animateOnHover?: boolean
}

export function VoiceVisualizer({
  className,
  size = 'md',
  color = 'green',
  showWhenListening = false,
  animateOnHover = false,
}: VoiceVisualizerProps) {
  const [barHeights, setBarHeights] = useState<number[]>([])
  const [isAnimating, setIsAnimating] = useState(false)

  const { isCurrentlyPlaying, getCurrentState } = useAudioPlayback()

  // Size configurations
  const sizeConfigs = {
    sm: {
      barCount: 5,
      barWidth: 'w-1',
      barHeight: 'h-4',
      spacing: 'space-x-1',
      containerHeight: 'h-4',
    },
    md: {
      barCount: 7,
      barWidth: 'w-1.5',
      barHeight: 'h-6',
      spacing: 'space-x-1.5',
      containerHeight: 'h-6',
    },
    lg: {
      barCount: 9,
      barWidth: 'w-2',
      barHeight: 'h-8',
      spacing: 'space-x-2',
      containerHeight: 'h-8',
    },
  }

  // Color configurations
  const colorClasses = {
    green: 'bg-eagles-green',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
  }

  const config = sizeConfigs[size]
  const colorClass = colorClasses[color]

  // Initialize bar heights
  useEffect(() => {
    setBarHeights(new Array(config.barCount).fill(0.2))
  }, [config.barCount])

  // Animation logic
  useEffect(() => {
    let animationFrame: number

    const animate = () => {
      if (isCurrentlyPlaying() || (showWhenListening && isAnimating)) {
        setBarHeights(prev => prev.map((_, index) => {
          // Create wave-like animation with some randomness
          const baseHeight = 0.3 + 0.4 * Math.sin(Date.now() * 0.005 + index * 0.5)
          const randomFactor = 0.8 + 0.4 * Math.random()
          return Math.max(0.1, Math.min(1, baseHeight * randomFactor))
        }))
        animationFrame = requestAnimationFrame(animate)
      } else {
        // Reset to idle state
        setBarHeights(new Array(config.barCount).fill(0.2))
      }
    }

    animate()

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame)
      }
    }
  }, [isCurrentlyPlaying, showWhenListening, isAnimating, config.barCount])

  const handleMouseEnter = () => {
    if (animateOnHover) {
      setIsAnimating(true)
    }
  }

  const handleMouseLeave = () => {
    if (animateOnHover) {
      setIsAnimating(false)
    }
  }

  const shouldShow = isCurrentlyPlaying() || (showWhenListening && isAnimating)

  if (!shouldShow) {
    return null
  }

  return (
    <div
      className={cn(
        'flex items-end justify-center',
        config.containerHeight,
        config.spacing,
        className
      )}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="img"
      aria-label="Audio visualizer"
    >
      {barHeights.map((height, index) => (
        <div
          key={index}
          className={cn(
            config.barWidth,
            config.barHeight,
            colorClass,
            'rounded-full transition-all duration-75 ease-out',
            'animate-pulse-slow'
          )}
          style={{
            height: `${height * 100}%`,
            animationDelay: `${index * 100}ms`,
          }}
        />
      ))}
    </div>
  )
}

// Pulse indicator for when audio is playing
export function AudioPulseIndicator({
  className,
  color = 'green',
  size = 'sm',
}: {
  className?: string
  color?: 'green' | 'blue' | 'purple' | 'red'
  size?: 'xs' | 'sm' | 'md' | 'lg'
}) {
  const { isCurrentlyPlaying } = useAudioPlayback()

  const sizeClasses = {
    xs: 'w-2 h-2',
    sm: 'w-3 h-3',
    md: 'w-4 h-4',
    lg: 'w-6 h-6',
  }

  const colorClasses = {
    green: 'bg-eagles-green',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
  }

  if (!isCurrentlyPlaying()) {
    return null
  }

  return (
    <div className={cn('relative', className)}>
      <div
        className={cn(
          'rounded-full animate-ping',
          sizeClasses[size],
          colorClasses[color]
        )}
      />
      <div
        className={cn(
          'absolute inset-0 rounded-full',
          sizeClasses[size],
          colorClasses[color]
        )}
      />
    </div>
  )
}

// Simple waveform bars (alternative to the animated visualizer)
export function WaveformBars({
  className,
  active = false,
  color = 'green',
  count = 5,
}: {
  className?: string
  active?: boolean
  color?: 'green' | 'blue' | 'purple' | 'red'
  count?: number
}) {
  const colorClasses = {
    green: 'bg-eagles-green',
    blue: 'bg-blue-500',
    purple: 'bg-purple-500',
    red: 'bg-red-500',
  }

  const colorClass = colorClasses[color]

  return (
    <div className={cn('flex items-end space-x-1 h-4', className)}>
      {Array.from({ length: count }, (_, index) => {
        const height = active
          ? 0.4 + 0.4 * Math.sin(Date.now() * 0.003 + index * 0.8)
          : 0.3

        return (
          <div
            key={index}
            className={cn(
              'w-1 bg-gray-300 rounded-full transition-all duration-100',
              active && colorClass
            )}
            style={{
              height: `${Math.max(0.2, Math.min(1, height)) * 100}%`,
            }}
          />
        )
      })}
    </div>
  )
}
