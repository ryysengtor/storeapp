'use client'

import { useState, useEffect } from 'react'
import { useStore } from '@/lib/store'
import { X, ExternalLink } from 'lucide-react'

export default function AdPopup() {
  const { adPopup } = useStore()
  const [isVisible, setIsVisible] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [hasShown, setHasShown] = useState(() => {
    if (typeof window === 'undefined') return false
    return !!sessionStorage.getItem('adPopupShown')
  })

  useEffect(() => {
    if (hasShown) return
    if (!adPopup || !adPopup.enabled) return

    // Show popup after delay
    const delay = adPopup.delay || 2000
    const timer = setTimeout(() => {
      setIsVisible(true)
    }, delay)

    return () => clearTimeout(timer)
  }, [adPopup?.id, adPopup?.enabled, adPopup?.delay, hasShown])

  const handleClose = () => {
    setIsClosing(true)
    setTimeout(() => {
      setIsVisible(false)
      setIsClosing(false)
      setHasShown(true)
      sessionStorage.setItem('adPopupShown', 'true')
    }, 300)
  }

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  if (!adPopup || !adPopup.enabled || hasShown || (!isVisible && !isClosing)) return null

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
        isClosing ? 'opacity-0' : isVisible ? 'opacity-100' : 'opacity-0'
      }`}
      onClick={handleOverlayClick}
    >
      {/* Backdrop */}
      <div className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`} />

      {/* Popup Content */}
      <div
        className={`relative max-w-xs w-full transition-all duration-400 ${
          isClosing
            ? 'opacity-0 scale-90 translate-y-8'
            : isVisible
              ? 'opacity-100 scale-100 translate-y-0'
              : 'opacity-0 scale-90 translate-y-8'
        }`}
        style={{
          animation: isVisible && !isClosing ? 'popupEnter 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards' : undefined,
        }}
      >
        <div className="bg-[var(--theme-card-bg,white)] border-3 border-[#1a1a1a] rounded-2xl shadow-[6px_6px_0_0_#1a1a1a] overflow-hidden">
          {/* Close button */}
          <button
            onClick={handleClose}
            className="absolute top-2 right-2 z-10 w-8 h-8 bg-white/90 border-2 border-[#1a1a1a] rounded-full shadow-[2px_2px_0_0_#1a1a1a] flex items-center justify-center hover:bg-neu-red hover:text-white transition-all duration-200 active:shadow-[1px_1px_0_0_#1a1a1a] active:translate-x-[1px] active:translate-y-[1px]"
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Popup Image - 1:1 Square */}
          {adPopup.imageUrl && (
            <div className="relative w-full" style={{ aspectRatio: '1/1' }}>
              <img
                src={adPopup.imageUrl}
                alt={adPopup.title}
                className="w-full h-full object-cover"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            </div>
          )}

          {/* Popup Text Content */}
          <div className="p-4">
            <h3 className="text-lg font-black leading-tight pr-8">{adPopup.title}</h3>
            {adPopup.description && (
              <p className="text-xs text-muted-foreground font-semibold mt-1.5 leading-relaxed line-clamp-2">
                {adPopup.description}
              </p>
            )}

            {/* Action button */}
            {adPopup.link && (
              <a
                href={adPopup.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 w-full neu-btn px-4 py-2.5 text-xs flex items-center justify-center gap-2 no-underline"
                onClick={handleClose}
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Lihat Sekarang
              </a>
            )}

            {/* Close text link */}
            <button
              onClick={handleClose}
              className="mt-2 w-full text-center text-[10px] font-bold text-muted-foreground hover:text-foreground transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
