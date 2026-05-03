'use client'

import { useEffect, useState } from 'react'

interface OrderLoadingProps {
  onComplete: () => void
  duration?: number
}

export default function OrderLoading({ onComplete, duration = 2500 }: OrderLoadingProps) {
  const [progress, setProgress] = useState(0)
  const [step, setStep] = useState(0)

  const steps = [
    { text: 'Memproses pesanan...', icon: '📦' },
    { text: 'Menghubungi server...', icon: '🌐' },
    { text: 'Menyiapkan checkout...', icon: '✨' },
    { text: 'Hampir selesai!', icon: '🚀' },
  ]

  useEffect(() => {
    const startTime = Date.now()
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const newProgress = Math.min((elapsed / duration) * 100, 100)
      setProgress(newProgress)

      // Update step based on progress
      if (newProgress < 25) setStep(0)
      else if (newProgress < 50) setStep(1)
      else if (newProgress < 75) setStep(2)
      else setStep(3)

      if (newProgress >= 100) {
        clearInterval(interval)
        setTimeout(onComplete, 200)
      }
    }, 30)

    return () => clearInterval(interval)
  }, [duration, onComplete])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div
        className="bg-[var(--theme-card-bg,white)] border-3 border-[#1a1a1a] rounded-2xl shadow-[8px_8px_0_0_#1a1a1a] p-8 max-w-sm w-full mx-4 text-center"
        style={{
          animation: 'loadingPopIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        }}
      >
        {/* Animated icon */}
        <div className="relative mx-auto w-20 h-20 mb-5">
          {/* Outer ring */}
          <div
            className="absolute inset-0 border-4 border-[#1a1a1a] rounded-full"
            style={{
              borderTopColor: '#FF6B9D',
              animation: 'loadingSpin 1s linear infinite',
            }}
          />
          {/* Inner bouncing icon */}
          <div
            className="absolute inset-3 bg-neu-yellow border-3 border-[#1a1a1a] rounded-full flex items-center justify-center"
            style={{
              animation: 'loadingPulse 1s ease-in-out infinite',
            }}
          >
            <span className="text-2xl" style={{ animation: 'loadingBounce 0.6s ease-in-out infinite' }}>
              {steps[step].icon}
            </span>
          </div>
        </div>

        {/* Step text */}
        <p className="text-lg font-black text-[var(--theme-text,#1a1a1a)] mb-2">
          {steps[step].text}
        </p>

        {/* Progress bar */}
        <div className="w-full h-4 bg-gray-100 border-3 border-[#1a1a1a] rounded-full overflow-hidden shadow-[2px_2px_0_0_#1a1a1a]">
          <div
            className="h-full bg-gradient-to-r from-neu-yellow via-neu-pink to-neu-green rounded-full transition-all duration-100 ease-out relative"
            style={{ width: `${progress}%` }}
          >
            {/* Shimmer effect on progress */}
            <div
              className="absolute inset-0 opacity-40"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)',
                animation: 'loadingShimmer 1.5s ease-in-out infinite',
              }}
            />
          </div>
        </div>

        {/* Percentage */}
        <p className="text-sm font-black text-muted-foreground mt-3">
          {Math.round(progress)}%
        </p>

        {/* Dots animation */}
        <div className="flex items-center justify-center gap-2 mt-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="w-2.5 h-2.5 bg-[var(--theme-primary,#FFE156)] border-2 border-[#1a1a1a] rounded-full"
              style={{
                animation: `loadingDot 1.2s ease-in-out ${i * 0.2}s infinite`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
