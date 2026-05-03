'use client'

import { useStore } from '@/lib/store'
import { useMemo, useEffect } from 'react'
import ProductCard from './ProductCard'
import { Search, Sparkles, TrendingUp, X, Download, Smartphone } from 'lucide-react'

function ProductSkeleton() {
  return (
    <div className="neu-card-static overflow-hidden animate-pulse">
      <div className="aspect-square bg-gray-200 border-b-3 border-[#1a1a1a]" />
      <div className="p-3 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-100 rounded w-1/2" />
      </div>
    </div>
  )
}

export default function ProductList({ initialized }: { initialized: boolean }) {
  const { products, categories, activeCategory, setActiveCategory, searchQuery, setSearchQuery, fetchCategories } = useStore()

  useEffect(() => {
    fetchCategories()
  }, [])

  const premiumProducts = useMemo(() => {
    let filtered = products.filter((p) => p.type === 'premium' || !p.type)

    if (activeCategory) {
      filtered = filtered.filter((p) => p.categoryId === activeCategory)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      )
    }

    return filtered
  }, [products, activeCategory, searchQuery])

  const digitalProducts = useMemo(() => {
    let filtered = products.filter((p) => p.type === 'digital')

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      )
    }

    return filtered
  }, [products, searchQuery])

  const filteredProducts = useMemo(() => {
    let filtered = products

    if (activeCategory) {
      filtered = filtered.filter((p) => p.categoryId === activeCategory)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      )
    }

    return filtered
  }, [products, activeCategory, searchQuery])

  const featuredProducts = filteredProducts.filter((p) => p.badges?.length > 0)

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Hero section */}
      <div className="neu-card-static p-6 sm:p-8 mb-6 bg-gradient-to-br from-neu-yellow via-neu-cream to-neu-green relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-neu-pink/20 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-neu-blue/20 rounded-full translate-y-1/2 -translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 text-neu-pink" />
            <span className="neu-badge bg-neu-pink text-white text-sm">NEW</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black leading-tight">
            Akun Premium & <span className="text-neu-pink">Produk Digital</span>
          </h2>
          <p className="text-sm sm:text-base font-semibold text-muted-foreground mt-2 max-w-md">
            Dapatkan akses premium untuk aplikasi favoritmu dan produk digital berkualitas. Aman, cepat, dan legal!
          </p>
        </div>
      </div>

      {/* Search bar */}
      <div className="mb-6">
        <div className="neu-input flex items-center gap-2 px-4 py-2.5">
          <Search className="w-5 h-5 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full outline-none bg-transparent font-semibold text-sm placeholder:text-muted-foreground"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="shrink-0">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category filters */}
      {categories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-2 mb-6 custom-scrollbar">
          <button
            onClick={() => setActiveCategory(null)}
            className={`shrink-0 px-4 py-2 text-sm font-bold ${
              !activeCategory ? 'neu-tab-active' : 'neu-tab-inactive'
            }`}
          >
            ✨ Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
              className={`shrink-0 px-4 py-2 text-sm font-bold ${
                activeCategory === cat.id ? 'neu-tab-active' : 'neu-tab-inactive'
              }`}
            >
              {cat.icon} {cat.name}
            </button>
          ))}
        </div>
      )}

      {/* Loading State */}
      {!initialized ? (
        <div>
          <div className="mb-4">
            <h3 className="text-lg font-black mb-4">Memuat Produk...</h3>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <ProductSkeleton key={i} />
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Featured Products - only show on main page (no filter/search) */}
          {featuredProducts.length > 0 && !activeCategory && !searchQuery && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-neu-pink" />
                <h3 className="text-lg font-black">Produk Unggulan</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}

          {/* Premium App Products Section */}
          {premiumProducts.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Smartphone className="w-5 h-5 text-neu-pink" />
                <h3 className="text-lg font-black">
                  {activeCategory || searchQuery ? 'Produk Aplikasi Premium' : 'Aplikasi Premium'}
                </h3>
                <span className="neu-badge bg-neu-yellow text-[#1a1a1a] text-[10px]">
                  {premiumProducts.length} produk
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {premiumProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}

          {/* Digital Products Section */}
          {digitalProducts.length > 0 && (
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <Download className="w-5 h-5 text-neu-blue" />
                <h3 className="text-lg font-black">
                  {searchQuery ? 'Produk Digital' : 'Produk Digital'}
                </h3>
                <span className="neu-badge bg-neu-blue text-white text-[10px]">
                  {digitalProducts.length} produk
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {digitalProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {premiumProducts.length === 0 && digitalProducts.length === 0 && (
            <div className="neu-card-static p-12 text-center">
              <p className="text-5xl mb-4">🔍</p>
              <p className="text-xl font-black">Produk Tidak Ditemukan</p>
              <p className="text-sm text-muted-foreground font-semibold mt-2">
                Coba ubah kata kunci atau filter kategori
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
