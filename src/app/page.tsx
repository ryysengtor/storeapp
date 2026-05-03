'use client'

import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import StoreHeader from '@/components/store/StoreHeader'
import BannerCarousel from '@/components/store/BannerCarousel'
import MarqueeBanner from '@/components/store/MarqueeBanner'
import ProductList from '@/components/store/ProductList'
import ProductDetail from '@/components/store/ProductDetail'
import CekTransaksi from '@/components/store/CekTransaksi'
import ProfilPage from '@/components/store/ProfilPage'
import ProdukSukses from '@/components/store/ProdukSukses'
import LoginPage from '@/components/store/LoginPage'
import BottomNav from '@/components/store/BottomNav'
import ThemeProvider from '@/components/store/ThemeProvider'
import AdPopup from '@/components/store/AdPopup'
import BackgroundMusic from '@/components/store/BackgroundMusic'
import SupabaseSetup from '@/components/store/SupabaseSetup'

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--theme-bg,#FFF8E7)]">
      <div className="text-center">
        <div className="w-16 h-16 bg-[var(--theme-primary,#FFE156)] border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-2xl flex items-center justify-center mx-auto shadow-[5px_5px_0_0_var(--theme-card-border,#1a1a1a)] neu-loading-bounce">
          <span className="text-2xl">🛍️</span>
        </div>
        <p className="font-black text-lg mt-4 text-[var(--theme-text,#1a1a1a)]">Memuat...</p>
        <div className="flex items-center justify-center gap-1.5 mt-3">
          <div className="w-2 h-2 bg-[var(--theme-primary,#FFE156)] border border-[var(--theme-card-border,#1a1a1a)] rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 bg-[var(--theme-accent,#FF6B9D)] border border-[var(--theme-card-border,#1a1a1a)] rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 bg-neu-green border border-[var(--theme-card-border,#1a1a1a)] rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const { currentView, fetchProducts, fetchCategories, fetchBadges, fetchSettings, fetchPaymentMethods, fetchBanners, fetchAdPopup, fetchUserSession, isUserAuthenticated, setIsLoading, isLoading } = useStore()
  const [initialized, setInitialized] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'not-configured' | 'configured'>('checking')

  // Check Supabase connection first
  useEffect(() => {
    const checkSupabase = async () => {
      try {
        const res = await fetch('/api/setup/status')
        if (res.ok) {
          const data = await res.json()
          if (data.connected) {
            setSupabaseStatus('configured')
          } else {
            setSupabaseStatus('not-configured')
          }
        } else {
          setSupabaseStatus('not-configured')
        }
      } catch {
        setSupabaseStatus('not-configured')
      }
    }
    checkSupabase()
  }, [])

  // Check user auth
  useEffect(() => {
    if (supabaseStatus !== 'configured') return
    const checkAuth = async () => {
      await fetchUserSession()
      setAuthChecked(true)
    }
    checkAuth()
  }, [supabaseStatus])

  // Fetch data when authenticated
  useEffect(() => {
    if (!authChecked || !isUserAuthenticated) return
    const init = async () => {
      setIsLoading(true)
      await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchBadges(),
        fetchSettings(),
        fetchPaymentMethods(),
        fetchBanners(),
        fetchAdPopup(),
      ])
      setIsLoading(false)
      setInitialized(true)
    }
    init()
  }, [authChecked, isUserAuthenticated])

  // Show Supabase setup if not connected
  if (supabaseStatus === 'not-configured') {
    return <SupabaseSetup />
  }

  // Show loading while checking Supabase
  if (supabaseStatus === 'checking') {
    return <LoadingScreen />
  }

  // Show loading while checking auth
  if (!authChecked) {
    return <LoadingScreen />
  }

  // Show login if not authenticated
  if (!isUserAuthenticated) {
    return (
      <ThemeProvider>
        <LoginPage />
      </ThemeProvider>
    )
  }

  // Show loading while fetching data
  if (!initialized) {
    return <LoadingScreen />
  }

  const showBottomNav = currentView !== 'product-detail' && currentView !== 'login'
  const contentPadding = showBottomNav ? 'pb-bottom-nav' : ''

  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col bg-[var(--theme-bg,#FFF8E7)]">
        <StoreHeader />

        <main className={`flex-1 page-enter ${contentPadding}`}>
          {currentView === 'store' && <ProductList initialized={initialized} />}
          {currentView === 'product-detail' && <ProductDetail />}
          {currentView === 'cek-transaksi' && <CekTransaksi />}
          {currentView === 'profil' && <ProfilPage />}
          {currentView === 'produk-sukses' && <ProdukSukses />}
        </main>

        {showBottomNav && <BottomNav />}

        {/* Ad Popup - shows on first visit */}
        <AdPopup />

        {/* Background Music Player */}
        <BackgroundMusic />
      </div>
    </ThemeProvider>
  )
}
