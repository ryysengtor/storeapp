'use client'

import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import StoreHeader from '@/components/store/StoreHeader'
import BannerCarousel from '@/components/store/BannerCarousel'
import MarqueeBanner from '@/components/store/MarqueeBanner'
import ProductList from '@/components/store/ProductList'
import ProductDetail from '@/components/store/ProductDetail'
import AdminLogin from '@/components/store/AdminLogin'
import AdminPanel from '@/components/store/AdminPanel'
import CekTransaksi from '@/components/store/CekTransaksi'
import StoreFooter from '@/components/store/StoreFooter'
import ThemeProvider from '@/components/store/ThemeProvider'

export default function HomePage() {
  const { currentView, fetchProducts, fetchCategories, fetchBadges, fetchSettings, fetchPaymentMethods, fetchBanners, adminToken, setIsLoading, isLoading } = useStore()
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    const init = async () => {
      setIsLoading(true)
      await Promise.all([
        fetchProducts(),
        fetchCategories(),
        fetchBadges(),
        fetchSettings(),
        fetchPaymentMethods(),
        fetchBanners(),
      ])
      setIsLoading(false)
      setInitialized(true)
    }
    init()
  }, [])

  return (
    <ThemeProvider>
      <div className="min-h-screen flex flex-col bg-[var(--theme-bg,#FFF8E7)]">
        <StoreHeader />
        <BannerCarousel />
        <MarqueeBanner />

        <main className="flex-1">
          {currentView === 'store' && <ProductList initialized={initialized} />}
          {currentView === 'product-detail' && <ProductDetail />}
          {currentView === 'admin-login' && <AdminLogin />}
          {currentView === 'admin' && adminToken && <AdminPanel />}
          {currentView === 'cek-transaksi' && <CekTransaksi />}
        </main>

        <StoreFooter />
      </div>
    </ThemeProvider>
  )
}
