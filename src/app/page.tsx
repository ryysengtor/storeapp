'use client'

import { useEffect } from 'react'
import { useStore } from '@/lib/store'
import StoreHeader from '@/components/store/StoreHeader'
import MarqueeBanner from '@/components/store/MarqueeBanner'
import ProductList from '@/components/store/ProductList'
import ProductDetail from '@/components/store/ProductDetail'
import AdminLogin from '@/components/store/AdminLogin'
import AdminPanel from '@/components/store/AdminPanel'
import StoreFooter from '@/components/store/StoreFooter'

export default function HomePage() {
  const { currentView, fetchProducts, fetchCategories, fetchBadges, fetchSettings, fetchPaymentMethods, adminToken } = useStore()

  useEffect(() => {
    fetchProducts()
    fetchCategories()
    fetchBadges()
    fetchSettings()
    fetchPaymentMethods()
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-neu-cream">
      <StoreHeader />
      <MarqueeBanner />

      <main className="flex-1">
        {currentView === 'store' && <ProductList />}
        {currentView === 'product-detail' && <ProductDetail />}
        {currentView === 'admin-login' && <AdminLogin />}
        {currentView === 'admin' && adminToken && <AdminPanel />}
      </main>

      <StoreFooter />
    </div>
  )
}
