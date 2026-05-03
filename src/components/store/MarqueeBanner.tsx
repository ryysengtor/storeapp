'use client'

import { useStore } from '@/lib/store'

export default function MarqueeBanner() {
  const { settings } = useStore()

  const items = [
    '🔥 PROMO SPESIAL! YouTube Premium Mulai 25Ribu',
    '⚡ Spotify Premium Tanpa Iklan - Sekarang Tersedia!',
    '🎨 Canva Pro - Desain Tanpa Batas!',
    '💎 Netflix Premium 4K Ultra HD',
    '🚀 Adobe Creative Cloud Lengkap!',
    '🌟 Disney+ Hotstar - Marvel, Star Wars & More!',
    '✅ Pembayaran Mudah via QRIS & Transfer',
    '📱 Semua Produk Resmi & Legal',
    '🎯 Garansi Aktifasi 100%',
    '💬 Fast Response via WhatsApp',
  ]

  return (
    <div>
      {/* Banner image */}
      {settings.bannerUrl && (
        <div className="border-b-3 border-[#1a1a1a]">
          <img
            src={settings.bannerUrl}
            alt="Store Banner"
            className="w-full h-32 sm:h-48 md:h-56 object-cover"
          />
        </div>
      )}

      {/* Marquee */}
      <div className="bg-neu-yellow border-b-3 border-t-3 border-[#1a1a1a] overflow-hidden">
        <div className="py-2.5 flex animate-marquee whitespace-nowrap">
          {[...items, ...items].map((item, index) => (
            <span
              key={index}
              className="mx-6 text-sm font-bold text-[#1a1a1a] flex items-center gap-2"
            >
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}
