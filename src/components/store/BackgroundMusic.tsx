'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useStore } from '@/lib/store'

const SESSION_KEY = 'bgMusicPlaying'

export default function BackgroundMusic() {
  const { settings } = useStore()
  const audioRef = useRef<HTMLAudioElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)

  const { musicUrl, musicEnabled, musicAutoplay } = settings
  const isEnabled = musicUrl && musicEnabled === 'true'

  const togglePlay = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return

    if (isPlaying) {
      audio.pause()
      setIsPlaying(false)
      sessionStorage.setItem(SESSION_KEY, 'false')
    } else {
      audio.play().then(() => {
        setIsPlaying(true)
        sessionStorage.setItem(SESSION_KEY, 'true')
        setHasInteracted(true)
      }).catch(() => {
        // Browser blocked autoplay, user needs to interact first
        setIsPlaying(false)
        sessionStorage.setItem(SESSION_KEY, 'false')
      })
    }
  }, [isPlaying])

  // Initialize audio and attempt autoplay
  useEffect(() => {
    if (!isEnabled) return

    const audio = audioRef.current
    if (!audio) return

    // Check session preference
    const sessionPref = sessionStorage.getItem(SESSION_KEY)

    const tryAutoplay = async () => {
      if (musicAutoplay === 'true' && sessionPref !== 'false') {
        try {
          await audio.play()
          setIsPlaying(true)
          sessionStorage.setItem(SESSION_KEY, 'true')
        } catch {
          // Browser blocked autoplay - wait for user interaction
          setIsPlaying(false)
          sessionStorage.setItem(SESSION_KEY, 'false')

          // Try on first user interaction
          const handleFirstInteraction = async () => {
            if (hasInteracted) return
            try {
              await audio.play()
              setIsPlaying(true)
              sessionStorage.setItem(SESSION_KEY, 'true')
              setHasInteracted(true)
            } catch {
              // Still blocked, ignore
            }
            document.removeEventListener('click', handleFirstInteraction)
            document.removeEventListener('touchstart', handleFirstInteraction)
          }
          document.addEventListener('click', handleFirstInteraction, { once: true })
          document.addEventListener('touchstart', handleFirstInteraction, { once: true })
        }
      } else if (sessionPref === 'true') {
        // User previously was playing, try to resume
        audio.play().then(() => {
          setIsPlaying(true)
        }).catch(() => {
          setIsPlaying(false)
        })
      }
    }

    // Small delay to ensure audio element is ready
    const timer = setTimeout(tryAutoplay, 500)
    return () => clearTimeout(timer)
  }, [musicUrl, musicAutoplay, isEnabled, hasInteracted])

  // Handle audio errors gracefully
  const handleError = () => {
    setIsPlaying(false)
    sessionStorage.setItem(SESSION_KEY, 'false')
  }

  // Handle audio end (for non-looping, though we loop)
  const handleEnded = () => {
    // Loop is set on the audio element, but just in case
    setIsPlaying(false)
  }

  // Don't render if no music URL or music is disabled
  if (!isEnabled) return null

  return (
    <>
      <audio
        ref={audioRef}
        src={musicUrl}
        loop
        preload="auto"
        onError={handleError}
        onEnded={handleEnded}
      />
      <button
        onClick={togglePlay}
        aria-label={isPlaying ? 'Pause music' : 'Play music'}
        className="fixed bottom-20 right-4 z-40 w-11 h-11 flex items-center justify-center border-2 border-[#1a1a1a] rounded-full shadow-[3px_3px_0_0_#1a1a1a] bg-[var(--theme-primary,#FFE156)] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#1a1a1a] active:translate-y-0 active:shadow-[1px_1px_0_0_#1a1a1a] transition-all duration-200 select-none"
      >
        <span className="text-lg leading-none">
          {isPlaying ? '🎵' : '🔇'}
        </span>
        {/* Playing animation pulse */}
        {isPlaying && (
          <span className="absolute inset-0 rounded-full border-2 border-[var(--theme-primary,#FFE156)] animate-ping opacity-30" />
        )}
      </button>
    </>
  )
}
