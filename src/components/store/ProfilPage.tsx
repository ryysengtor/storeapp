'use client'

import { useEffect, useState } from 'react'
import { useStore } from '@/lib/store'
import {
  User,
  LogOut,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  ShoppingBag,
  Calendar,
  KeyRound,
  Download,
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
    case 'pending':
      return { label: 'Menunggu', color: 'bg-neu-yellow text-[#1a1a1a]', icon: <Clock className="w-3 h-3" /> }
    case 'paid':
      return { label: 'Dibayar', color: 'bg-neu-blue text-white', icon: <CheckCircle className="w-3 h-3" /> }
    case 'processing':
      return { label: 'Diproses', color: 'bg-neu-orange text-[#1a1a1a]', icon: <Clock className="w-3 h-3" /> }
    case 'success':
      return { label: 'Sukses', color: 'bg-neu-green text-[#1a1a1a]', icon: <CheckCircle className="w-3 h-3" /> }
    case 'cancelled':
      return { label: 'Dibatalkan', color: 'bg-neu-red text-white', icon: <XCircle className="w-3 h-3" /> }
    default:
      return { label: status, color: 'bg-gray-200 text-gray-600', icon: <Clock className="w-3 h-3" /> }
  }
}

export default function ProfilPage() {
  const { user, userLogout, fetchUserOrders, userOrders } = useStore()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      await fetchUserOrders()
      setLoading(false)
    }
    load()
  }, [])

  if (!user) return null

  const totalOrders = userOrders.length
  const successOrders = userOrders.filter((o) => o.status === 'success')
  const pendingOrders = userOrders.filter((o) => o.status === 'pending' || o.status === 'processing')
  const totalSpent = successOrders.reduce((sum, o) => sum + (o.variant?.price || 0), 0)

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 pb-24">
      {/* Profile Header Card */}
      <div className="neu-card-static p-6 text-center mb-6">
        <div className="w-20 h-20 bg-[var(--theme-primary,#FFE156)] border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-2xl flex items-center justify-center mx-auto shadow-[5px_5px_0_0_var(--theme-card-border,#1a1a1a)] mb-4">
          <span className="text-3xl font-black text-[var(--theme-text,#1a1a1a)]">
            {user.username.charAt(0).toUpperCase()}
          </span>
        </div>
        <h2 className="text-2xl font-black text-[var(--theme-text,#1a1a1a)]">{user.username}</h2>
        <p className="text-sm font-bold text-muted-foreground mt-1 flex items-center justify-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          Bergabung {new Date(user.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>

        {/* Logout button */}
        <button
          onClick={userLogout}
          className="mt-4 neu-btn px-6 py-2.5 text-sm inline-flex items-center gap-2"
          style={{ background: '#FF6B6B', color: 'white' }}
        >
          <LogOut className="w-4 h-4" />
          Keluar
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        <div className="neu-card-static p-4 text-center">
          <div className="w-10 h-10 bg-neu-blue/15 border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center mx-auto mb-2">
            <ShoppingBag className="w-5 h-5 text-neu-blue" />
          </div>
          <p className="text-xl font-black">{totalOrders}</p>
          <p className="text-[10px] font-bold text-muted-foreground">Total Pesanan</p>
        </div>
        <div className="neu-card-static p-4 text-center">
          <div className="w-10 h-10 bg-neu-yellow/30 border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center mx-auto mb-2">
            <Clock className="w-5 h-5 text-neu-orange" />
          </div>
          <p className="text-xl font-black">{pendingOrders.length}</p>
          <p className="text-[10px] font-bold text-muted-foreground">Menunggu</p>
        </div>
        <div className="neu-card-static p-4 text-center">
          <div className="w-10 h-10 bg-neu-green/15 border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center mx-auto mb-2">
            <CheckCircle className="w-5 h-5 text-neu-green" />
          </div>
          <p className="text-xl font-black">{successOrders.length}</p>
          <p className="text-[10px] font-bold text-muted-foreground">Sukses</p>
        </div>
      </div>

      {/* Spending Summary */}
      {totalSpent > 0 && (
        <div className="neu-card-static p-4 mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-neu-green border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center">
              <span className="text-lg">💰</span>
            </div>
            <div>
              <p className="text-xs font-bold text-muted-foreground">Total Pengeluaran</p>
              <p className="text-lg font-black">{formatPrice(totalSpent)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Orders */}
      <div className="neu-card-static p-5">
        <h3 className="font-black text-base mb-4 flex items-center gap-2">
          <Package className="w-5 h-5" />
          Pesanan Terbaru
        </h3>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="w-6 h-6 border-3 border-[var(--theme-card-border,#1a1a1a)] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : userOrders.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-14 h-14 bg-neu-cream border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl flex items-center justify-center mx-auto mb-3">
              <Package className="w-7 h-7 text-muted-foreground" />
            </div>
            <p className="font-black text-muted-foreground">Belum ada pesanan</p>
            <p className="text-xs text-muted-foreground font-semibold mt-1">Yuk mulai berbelanja!</p>
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
            {userOrders.slice(0, 10).map((order) => {
              const status = getStatusBadge(order.status)
              return (
                <div key={order.id} className="bg-[var(--muted,#f5f0e8)] border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-xl p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 bg-[var(--theme-card-bg,#fff)] border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                        {order.product?.imageUrl ? (
                          <img src={order.product.imageUrl} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Package className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-black text-sm truncate">{order.product?.name || '-'}</p>
                        <p className="text-xs font-bold text-muted-foreground">{order.variant?.name}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          {order.product?.type === 'premium' && <KeyRound className="w-3 h-3 text-neu-orange" />}
                          {order.product?.type === 'digital' && <Download className="w-3 h-3 text-neu-blue" />}
                          <span className="text-[10px] font-bold text-muted-foreground font-mono">{order.transactionCode}</span>
                        </div>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`neu-badge text-[10px] flex items-center gap-1 ${status.color}`}>
                        {status.icon} {status.label}
                      </span>
                      {order.variant && (
                        <p className="text-xs font-black mt-1">{formatPrice(order.variant.price)}</p>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
