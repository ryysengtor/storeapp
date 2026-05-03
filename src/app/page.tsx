'use client'

import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import StoreHeader from '@/components/store/StoreHeader'
import MarqueeBanner from '@/components/store/MarqueeBanner'
import ProductList from '@/components/store/ProductList'
import ProductDetail from '@/components/store/ProductDetail'
import AdminLogin from '@/components/store/AdminLogin'
import AdminPanel from '@/components/store/AdminPanel'
import StoreFooter from '@/components/store/StoreFooter'

export default function HomePage() {
  const { currentView, fetchProducts, fetchCategories, fetchBadges, fetchSettings, fetchPaymentMethods, adminToken, setIsLoading, isLoading } = useStore()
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
      ])
      setIsLoading(false)
      setInitialized(true)
    }
    init()
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-neu-cream">
      <StoreHeader />
      <MarqueeBanner />

      <main className="flex-1">
        {currentView === 'store' && <ProductList initialized={initialized} />}
        {currentView === 'product-detail' && <ProductDetail />}
        {currentView === 'admin-login' && <AdminLogin />}
        {currentView === 'admin' && adminToken && <AdminPanel />}
      </main>

      <StoreFooter />
    </div>
  )
}
