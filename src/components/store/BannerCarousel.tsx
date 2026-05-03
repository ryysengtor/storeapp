'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useStore } from '@/lib/store'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function BannerCarousel() {
  const { banners } = useStore()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [touchStart, setTouchStart] = useState<number | null>(null)
  const [touchEnd, setTouchEnd] = useState<number | null>(null)
  const [slideDirection, setSlideDirection] = useState<'left' | 'right'>('left')
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Only show enabled banners
  const enabledBanners = banners.filter((b) => b.enabled)

  const goToSlide = useCallback((index: number, direction: 'left' | 'right' = 'left') => {
    if (isAnimating || index === currentIndex) return
    setIsAnimating(true)
    setSlideDirection(direction)
    setTimeout(() => {
      setCurrentIndex(index)
      setTimeout(() => {
        setIsAnimating(false)
      }, 50)
    }, 300)
  }, [isAnimating, currentIndex])

  const goToNext = useCallback(() => {
    if (enabledBanners.length <= 1) return
    const nextIndex = (currentIndex + 1) % enabledBanners.length
    goToSlide(nextIndex, 'left')
  }, [enabledBanners.length, currentIndex, goToSlide])

  const goToPrev = useCallback(() => {
    if (enabledBanners.length <= 1) return
    const prevIndex = (currentIndex - 1 + enabledBanners.length) % enabledBanners.length
    goToSlide(prevIndex, 'right')
  }, [enabledBanners.length, currentIndex, goToSlide])

  // Auto-slide every 5 seconds
  useEffect(() => {
    if (enabledBanners.length <= 1) return
    if (timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(goToNext, 5000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [enabledBanners.length, goToNext])

  // Clamp index if banners change (derived state, no setState in effect)
  const safeIndex = Math.min(currentIndex, Math.max(enabledBanners.length - 1, 0))

  // Touch/swipe support
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null)
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe) goToNext()
    if (isRightSwipe) goToPrev()
  }

  // Pause auto-slide on hover
  const handleMouseEnter = () => {
    if (timerRef.current) clearInterval(timerRef.current)
  }

  const handleMouseLeave = () => {
    if (enabledBanners.length <= 1) return
    timerRef.current = setInterval(goToNext, 5000)
  }

  if (enabledBanners.length === 0) return null

  const currentBanner = enabledBanners[safeIndex]

  return (
    <div
      className="relative overflow-hidden select-none rounded-2xl"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Banner slides - full width with smooth aspect ratio */}
      <div className="relative w-full" style={{ aspectRatio: '16/7' }}>
        {/* Background gradient for smooth transitions */}
        <div className="absolute inset-0 bg-gray-100 rounded-2xl" />

        {enabledBanners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-all duration-600 ease-out ${
              index === currentIndex
                ? 'opacity-100 translate-x-0 scale-100'
                : index === (currentIndex - 1 + enabledBanners.length) % enabledBanners.length
                  ? 'opacity-0 -translate-x-full scale-95'
                  : 'opacity-0 translate-x-full scale-95'
            }`}
            style={{
              zIndex: index === currentIndex ? 10 : 0,
              borderRadius: '16px',
              overflow: 'hidden',
            }}
          >
            {banner.link ? (
              <a href={banner.link} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                <img
                  src={banner.imageUrl}
                  alt={banner.title || `Banner ${index + 1}`}
                  className="w-full h-full object-cover object-center"
                  draggable={false}
                  style={{ borderRadius: '16px' }}
                />
              </a>
            ) : (
              <img
                src={banner.imageUrl}
                alt={banner.title || `Banner ${index + 1}`}
                className="w-full h-full object-cover object-center"
                draggable={false}
                style={{ borderRadius: '16px' }}
              />
            )}

            {/* Smooth gradient overlay at bottom for text */}
            {banner.title && (
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/60 to-transparent" style={{ borderRadius: '0 0 16px 16px' }}>
                <p className="text-white font-black text-sm sm:text-base drop-shadow-lg truncate">{banner.title}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Navigation arrows - show on hover and if more than 1 banner */}
      {enabledBanners.length > 1 && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 border-3 border-[#1a1a1a] rounded-2xl shadow-[3px_3px_0_0_#1a1a1a] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:opacity-100 focus:opacity-100 transition-all duration-300 hover:bg-neu-yellow z-20 active:translate-y-[-50%] active:shadow-[1px_1px_0_0_#1a1a1a] active:scale-95"
            style={{ opacity: 0.7 }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = '1' }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = '0.7' }}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 border-3 border-[#1a1a1a] rounded-2xl shadow-[3px_3px_0_0_#1a1a1a] flex items-center justify-center opacity-0 group-hover:opacity-100 hover:opacity-100 focus:opacity-100 transition-all duration-300 hover:bg-neu-yellow z-20 active:translate-y-[-50%] active:shadow-[1px_1px_0_0_#1a1a1a] active:scale-95"
            style={{ opacity: 0.7 }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = '1' }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = '0.7' }}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Smooth dot indicators */}
      {enabledBanners.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {enabledBanners.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index, index > currentIndex ? 'left' : 'right')}
              className={`transition-all duration-400 ease-out rounded-full border-2 border-white/80 ${
                index === currentIndex
                  ? 'w-7 h-3 bg-white shadow-[0_2px_8px_rgba(0,0,0,0.3)]'
                  : 'w-3 h-3 bg-white/50 hover:bg-white/80'
              }`}
            />
          ))}
        </div>
      )}

      {/* Progress bar */}
      {enabledBanners.length > 1 && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/10 z-20" style={{ borderRadius: '0 0 16px 16px' }}>
          <div
            className="h-full bg-white/80 transition-all duration-300 ease-linear"
            style={{
              width: '100%',
              borderRadius: '0 0 16px 16px',
              animation: 'carouselProgress 5s linear infinite',
            }}
          />
        </div>
      )}
    </div>
  )
}
