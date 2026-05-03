'use client'

import { useStore, ViewType } from '@/lib/store'
import { User, Search, CheckCircle, Store } from 'lucide-react'

const navItems: { id: ViewType; label: string; icon: React.ElementType }[] = [
  { id: 'profil', label: 'Profil', icon: User },
  { id: 'cek-transaksi', label: 'Transaksi', icon: Search },
  { id: 'produk-sukses', label: 'Sukses', icon: CheckCircle },
]

export default function BottomNav() {
  const { currentView, setCurrentView } = useStore()

  // Don't show bottom nav on product detail or login views
  if (currentView === 'product-detail' || currentView === 'login') return null

  const handleNav = (view: ViewType) => {
    setCurrentView(view)
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-[var(--theme-card-bg,#ffffff)] border-t-3 border-[var(--theme-card-border,#1a1a1a)] safe-area-bottom">
      <div className="max-w-6xl mx-auto flex items-stretch">
        {/* Store / Home button - large center button */}
        <button
          onClick={() => handleNav('store')}
          className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-all relative ${
            currentView === 'store'
              ? 'text-[var(--theme-text,#1a1a1a)]'
              : 'text-muted-foreground'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            currentView === 'store'
              ? 'bg-[var(--theme-primary,#FFE156)] border-3 border-[var(--theme-card-border,#1a1a1a)] shadow-[2px_2px_0_0_var(--theme-card-border,#1a1a1a)] -translate-y-1'
              : 'border-2 border-transparent'
          }`}>
            <Store className={`w-5 h-5 ${currentView === 'store' ? 'text-[var(--theme-text,#1a1a1a)]' : ''}`} />
          </div>
          <span className={`text-[10px] font-black ${currentView === 'store' ? 'text-[var(--theme-text,#1a1a1a)]' : 'font-semibold'}`}>
            Toko
          </span>
        </button>

        {/* Profile */}
        <button
          onClick={() => handleNav('profil')}
          className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-all ${
            currentView === 'profil'
              ? 'text-[var(--theme-text,#1a1a1a)]'
              : 'text-muted-foreground'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            currentView === 'profil'
              ? 'bg-[var(--theme-accent,#FF6B9D)] border-3 border-[var(--theme-card-border,#1a1a1a)] shadow-[2px_2px_0_0_var(--theme-card-border,#1a1a1a)] -translate-y-1'
              : 'border-2 border-transparent'
          }`}>
            <User className={`w-5 h-5 ${currentView === 'profil' ? 'text-white' : ''}`} />
          </div>
          <span className={`text-[10px] font-black ${currentView === 'profil' ? 'text-[var(--theme-text,#1a1a1a)]' : 'font-semibold'}`}>
            Profil
          </span>
        </button>

        {/* Cek Transaksi */}
        <button
          onClick={() => handleNav('cek-transaksi')}
          className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-all ${
            currentView === 'cek-transaksi'
              ? 'text-[var(--theme-text,#1a1a1a)]'
              : 'text-muted-foreground'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            currentView === 'cek-transaksi'
              ? 'bg-neu-blue border-3 border-[var(--theme-card-border,#1a1a1a)] shadow-[2px_2px_0_0_var(--theme-card-border,#1a1a1a)] -translate-y-1'
              : 'border-2 border-transparent'
          }`}>
            <Search className={`w-5 h-5 ${currentView === 'cek-transaksi' ? 'text-white' : ''}`} />
          </div>
          <span className={`text-[10px] font-black ${currentView === 'cek-transaksi' ? 'text-[var(--theme-text,#1a1a1a)]' : 'font-semibold'}`}>
            Transaksi
          </span>
        </button>

        {/* Produk Sukses */}
        <button
          onClick={() => handleNav('produk-sukses')}
          className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 transition-all ${
            currentView === 'produk-sukses'
              ? 'text-[var(--theme-text,#1a1a1a)]'
              : 'text-muted-foreground'
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            currentView === 'produk-sukses'
              ? 'bg-neu-green border-3 border-[var(--theme-card-border,#1a1a1a)] shadow-[2px_2px_0_0_var(--theme-card-border,#1a1a1a)] -translate-y-1'
              : 'border-2 border-transparent'
          }`}>
            <CheckCircle className={`w-5 h-5 ${currentView === 'produk-sukses' ? 'text-[#1a1a1a]' : ''}`} />
          </div>
          <span className={`text-[10px] font-black ${currentView === 'produk-sukses' ? 'text-[var(--theme-text,#1a1a1a)]' : 'font-semibold'}`}>
            Sukses
          </span>
        </button>
      </div>
    </nav>
  )
}
