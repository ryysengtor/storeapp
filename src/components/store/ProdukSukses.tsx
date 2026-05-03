'use client'

import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import {
  CheckCircle,
  Package,
  Download,
  KeyRound,
  Mail,
  Clock,
} from 'lucide-react'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

function getStatusBadge(status: string) {
  switch (status) {
    case 'success':
      return { label: 'Selesai', color: 'bg-neu-green text-[#1a1a1a]', icon: <CheckCircle className="w-4 h-4" /> }
    default:
      return { label: status, color: 'bg-gray-200 text-gray-600', icon: <Clock className="w-4 h-4" /> }
  }
}

export default function ProdukSukses() {
  const { user, fetchUserOrders, userOrders } = useStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      await fetchUserOrders()
      setLoading(false)
    }
    load()
  }, [])

  const successOrders = userOrders.filter((o) => o.status === 'success')

  if (!user) return null

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
      {/* Header */}
      <div className="neu-card-static p-5 text-center mb-6">
        <div className="w-16 h-16 bg-neu-green border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-2xl flex items-center justify-center mx-auto shadow-[5px_5px_0_0_var(--theme-card-border,#1a1a1a)] mb-3">
          <CheckCircle className="w-8 h-8 text-[#1a1a1a]" />
        </div>
        <h2 className="text-xl font-black">Produk Sukses</h2>
        <p className="text-sm font-bold text-muted-foreground mt-1">
          {successOrders.length} produk berhasil
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-3 border-[var(--theme-card-border,#1a1a1a)] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : successOrders.length === 0 ? (
        <div className="neu-card-static p-10 text-center">
          <div className="w-16 h-16 bg-neu-cream border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="font-black text-muted-foreground">Belum ada produk sukses</p>
          <p className="text-xs text-muted-foreground font-semibold mt-1">
            Produk yang sudah disetujui admin akan muncul di sini
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {successOrders.map((order) => {
            const status = getStatusBadge(order.status)
            const isPremium = order.product?.type === 'premium'
            const isDigital = order.product?.type === 'digital'

            return (
              <div key={order.id} className="neu-card-static overflow-hidden">
                {/* Product header */}
                <div className="p-4 border-b-2 border-dashed border-[var(--theme-card-border,#1a1a1a)] flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl border-3 border-[var(--theme-card-border,#1a1a1a)] shrink-0 overflow-hidden" style={{ background: isPremium ? '#FFE156' : isDigital ? '#6CB4EE' : '#f5f0e8' }}>
                    {order.product?.imageUrl ? (
                      <img src={order.product.imageUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-xl">
                        {isPremium ? '⭐' : isDigital ? '💾' : '📦'}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-black truncate">{order.product?.name || '-'}</p>
                      <span className={`neu-badge text-[9px] ${status.color} shrink-0`}>
                        {status.icon} {status.label}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-muted-foreground">{order.variant?.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {isPremium && <span className="neu-badge bg-neu-yellow text-[#1a1a1a] text-[9px]"><KeyRound className="w-2.5 h-2.5" /> Premium</span>}
                      {isDigital && <span className="neu-badge bg-neu-blue text-white text-[9px]"><Download className="w-2.5 h-2.5" /> Digital</span>}
                      <span className="text-[10px] font-bold text-muted-foreground font-mono">{order.transactionCode}</span>
                    </div>
                  </div>
                  <p className="text-base font-black shrink-0">{formatPrice(order.variant?.price || 0)}</p>
                </div>

                {/* Delivery content - email sent notification */}
                <div className="p-4">
                  <div className="bg-neu-green/15 border-3 border-neu-green rounded-xl p-5 text-center">
                    <div className="w-14 h-14 bg-neu-green border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-full flex items-center justify-center mx-auto shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)] mb-3">
                      <Mail className="w-7 h-7 text-[#1a1a1a]" />
                    </div>
                    <p className="font-black text-base">Detail Produk Dikirim via Email</p>
                    <p className="text-xs text-muted-foreground font-semibold mt-1">
                      Detail produk telah dikirim ke email Anda. Cek inbox email untuk melihat data akses produk.
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
