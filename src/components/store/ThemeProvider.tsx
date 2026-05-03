'use client'

import { useStore } from '@/lib/store'
import { useEffect } from 'react'

export default function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { settings } = useStore()

  useEffect(() => {
    const root = document.documentElement

    // Apply theme mode (dark/light)
    if (settings.themeMode === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }

    // Apply custom colors as CSS custom properties
    if (settings.themePrimaryColor) {
      root.style.setProperty('--theme-primary', settings.themePrimaryColor)
    }
    if (settings.themeBackgroundColor) {
      root.style.setProperty('--theme-bg', settings.themeBackgroundColor)
    }
    if (settings.themeAccentColor) {
      root.style.setProperty('--theme-accent', settings.themeAccentColor)
    }

    // Apply derived colors for dark mode
    if (settings.themeMode === 'dark') {
      root.style.setProperty('--theme-bg', settings.themeBackgroundColor || '#1a1a2e')
      root.style.setProperty('--theme-text', '#ffffff')
      root.style.setProperty('--theme-card-bg', '#2a2a3e')
      root.style.setProperty('--theme-card-border', '#3a3a4e')
    } else {
      root.style.setProperty('--theme-text', '#1a1a1a')
      root.style.setProperty('--theme-card-bg', '#ffffff')
      root.style.setProperty('--theme-card-border', '#1a1a1a')
    }
  }, [settings.themeMode, settings.themePrimaryColor, settings.themeBackgroundColor, settings.themeAccentColor])

  return <>{children}</>
}
