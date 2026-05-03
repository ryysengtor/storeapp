'use client'

import { useState, useEffect, useCallback } from 'react'
import { useStore } from '@/lib/store'
import { ChevronLeft, ChevronRight } from 'lucide-react'

export default function BannerCarousel() {
  const { banners } = useStore()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)

  // Only show enabled banners
  const enabledBanners = banners.filter((b) => b.enabled)

  const goToNext = useCallback(() => {
    if (enabledBanners.length <= 1) return
    setIsTransitioning(true)
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % enabledBanners.length)
      setIsTransitioning(false)
    }, 300)
  }, [enabledBanners.length])

  const goToPrev = useCallback(() => {
    if (enabledBanners.length <= 1) return
    setIsTransitioning(true)
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + enabledBanners.length) % enabledBanners.length)
      setIsTransitioning(false)
    }, 300)
  }, [enabledBanners.length])

  // Auto-slide every 5 seconds
  useEffect(() => {
    if (enabledBanners.length <= 1) return
    const interval = setInterval(goToNext, 5000)
    return () => clearInterval(interval)
  }, [enabledBanners.length, goToNext])

  if (enabledBanners.length === 0) return null

  return (
    <div className="relative border-b-3 border-[#1a1a1a] overflow-hidden group">
      {/* Banner slides */}
      <div className="relative w-full" style={{ aspectRatio: '21/7' }}>
        {enabledBanners.map((banner, index) => (
          <div
            key={banner.id}
            className={`absolute inset-0 transition-all duration-500 ease-in-out ${
              index === currentIndex
                ? 'opacity-100 scale-100'
                : 'opacity-0 scale-105'
            }`}
            style={{ zIndex: index === currentIndex ? 10 : 0 }}
          >
            {banner.link ? (
              <a href={banner.link} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                <img
                  src={banner.imageUrl}
                  alt={banner.title || `Banner ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </a>
            ) : (
              <img
                src={banner.imageUrl}
                alt={banner.title || `Banner ${index + 1}`}
                className="w-full h-full object-cover"
              />
            )}
            {/* Title overlay */}
            {banner.title && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4 sm:p-6">
                <p className="text-white font-black text-lg sm:text-xl drop-shadow-lg">{banner.title}</p>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Navigation arrows - only show on hover and if more than 1 banner */}
      {enabledBanners.length > 1 && (
        <>
          <button
            onClick={goToPrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 border-3 border-[#1a1a1a] rounded-xl shadow-[3px_3px_0_0_#1a1a1a] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-neu-yellow z-20"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goToNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/90 border-3 border-[#1a1a1a] rounded-xl shadow-[3px_3px_0_0_#1a1a1a] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-neu-yellow z-20"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {enabledBanners.length > 1 && (
        <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          {enabledBanners.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setIsTransitioning(true)
                setTimeout(() => {
                  setCurrentIndex(index)
                  setIsTransitioning(false)
                }, 300)
              }}
              className={`transition-all duration-300 rounded-full border-2 border-[#1a1a1a] ${
                index === currentIndex
                  ? 'w-6 h-3 bg-white shadow-[2px_2px_0_0_#1a1a1a]'
                  : 'w-3 h-3 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
