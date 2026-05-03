'use client'

import { useStore } from '@/lib/store'
import { Settings, Shield, Store, Search } from 'lucide-react'

export default function StoreHeader() {
  const { settings, currentView, setCurrentView, adminToken } = useStore()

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

        {/* Navigation */}
        <div className="flex items-center gap-2">
          {currentView !== 'store' && (
            <button
              onClick={() => {
                setCurrentView('store')
                useStore.getState().setSelectedProductId(null)
              }}
              className="neu-btn-outline px-4 py-2 text-sm flex items-center gap-2"
            >
              <Store className="w-4 h-4" />
              <span className="hidden sm:inline">Toko</span>
            </button>
          )}

          {/* Cek Transaksi button */}
          {currentView !== 'cek-transaksi' && (
            <button
              onClick={() => setCurrentView('cek-transaksi')}
              className="neu-btn-outline px-3 py-2 text-sm flex items-center gap-2"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">Cek Transaksi</span>
            </button>
          )}

          {adminToken ? (
            <button
              onClick={() => {
                if (currentView === 'admin') {
                  setCurrentView('store')
                } else {
                  setCurrentView('admin')
                }
              }}
              className={`px-4 py-2 text-sm flex items-center gap-2 ${
                currentView === 'admin' ? 'neu-btn-pink' : 'neu-btn'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span className="hidden sm:inline">Admin Panel</span>
            </button>
          ) : (
            <button
              onClick={() => setCurrentView('admin-login')}
              className="neu-btn-outline px-3 py-2 text-sm flex items-center gap-2"
            >
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Admin</span>
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
