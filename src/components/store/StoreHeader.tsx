'use client'

import { useStore } from '@/lib/store'
import { Settings, Shield, Store, Sun, Moon } from 'lucide-react'

export default function StoreHeader() {
  const { settings, currentView, setCurrentView, adminToken, user, isUserAuthenticated } = useStore()

  const toggleTheme = () => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark')
    }
  }

  const isDark = typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false

  return (
    <header className="sticky top-0 z-50 bg-[var(--theme-bg,#FFF8E7)] border-b-3 border-[var(--theme-card-border,#1a1a1a)]">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo & Site Name */}
        <button
          onClick={() => {
            setCurrentView('store')
            useStore.getState().setSelectedProductId(null)
            useStore.getState().setActiveCategory(null)
          }}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <div className="w-11 h-11 bg-[var(--theme-primary,#FFE156)] border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)] overflow-hidden">
            {settings.logoUrl ? (
              <img src={settings.logoUrl} alt="Logo" className="w-9 h-9 object-contain" />
            ) : (
              <Store className="w-6 h-6" />
            )}
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight leading-tight text-[var(--foreground)]">
              {settings.siteName || 'Digital Store'}
            </h1>
            <p className="text-xs font-bold text-muted-foreground">Premium App Store</p>
          </div>
        </button>

        {/* Right side actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            className="w-9 h-9 bg-[var(--theme-card-bg,#fff)] border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center shadow-[2px_2px_0_0_var(--theme-card-border,#1a1a1a)] hover:shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)] hover:-translate-y-0.5 transition-all"
            title={isDark ? 'Mode Siang' : 'Mode Malam'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* User badge */}
          {isUserAuthenticated && user && (
            <button
              onClick={() => setCurrentView('profil')}
              className="w-9 h-9 bg-[var(--theme-accent,#FF6B9D)] border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-full flex items-center justify-center shadow-[2px_2px_0_0_var(--theme-card-border,#1a1a1a)] hover:shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)] hover:-translate-y-0.5 transition-all"
              title={user.username}
            >
              <span className="text-white text-xs font-black">{user.username.charAt(0).toUpperCase()}</span>
            </button>
          )}

          {/* Admin link */}
          <a
            href="/admin"
            className={adminToken ? 'neu-btn px-3 py-2 text-sm flex items-center gap-1.5' : 'w-9 h-9 bg-[var(--theme-card-bg,#fff)] border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center shadow-[2px_2px_0_0_var(--theme-card-border,#1a1a1a)] hover:shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)] hover:-translate-y-0.5 transition-all'}
            title="Admin Panel"
          >
            {adminToken ? <Settings className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
            {adminToken && <span className="hidden sm:inline">Admin</span>}
          </a>
        </div>
      </div>
    </header>
  )
}
