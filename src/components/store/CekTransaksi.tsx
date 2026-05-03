'use client'

import { useStore } from '@/lib/store'
import { useState } from 'react'
import {
  Search,
  ArrowLeft,
  Package,
  User,
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  Download,
  ExternalLink,
} from 'lucide-react'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

function getStatusInfo(status: string) {
  switch (status) {
    case 'pending':
      return { label: 'Menunggu Pembayaran', color: 'bg-neu-yellow text-[#1a1a1a]', icon: <Clock className="w-5 h-5" /> }
    case 'paid':
      return { label: 'Sudah Dibayar', color: 'bg-neu-blue text-white', icon: <CheckCircle className="w-5 h-5" /> }
    case 'processing':
      return { label: 'Sedang Diproses', color: 'bg-neu-orange text-[#1a1a1a]', icon: <Loader2 className="w-5 h-5" /> }
    case 'success':
      return { label: 'Selesai', color: 'bg-neu-green text-[#1a1a1a]', icon: <CheckCircle className="w-5 h-5" /> }
    case 'completed':
      return { label: 'Selesai', color: 'bg-neu-green text-[#1a1a1a]', icon: <CheckCircle className="w-5 h-5" /> }
    case 'cancelled':
      return { label: 'Dibatalkan', color: 'bg-neu-red text-white', icon: <XCircle className="w-5 h-5" /> }
    default:
      return { label: status.toUpperCase(), color: 'bg-gray-200 text-gray-600', icon: <AlertCircle className="w-5 h-5" /> }
  }
}

export default function CekTransaksi() {
  const { setCurrentView, settings } = useStore()
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')

  const handleCheck = async () => {
    if (!code.trim()) return
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch(`/api/orders/check?code=${encodeURIComponent(code.trim())}`)
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'Terjadi kesalahan')
      } else {
        setResult(data)
      }
    } catch (err) {
      setError('Gagal terhubung ke server')
    } finally {
      setLoading(false)
    }
  }

  const isDigitalProduct = result?.product?.type === 'digital'

  return (
    <div className="max-w-lg mx-auto px-4 py-8">
      <button
        onClick={() => setCurrentView('store')}
        className="neu-btn-outline px-4 py-2 text-sm flex items-center gap-2 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <div className="neu-card-static p-6 sm:p-8">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-neu-yellow border-3 border-[#1a1a1a] rounded-2xl flex items-center justify-center mx-auto shadow-[4px_4px_0_0_#1a1a1a] mb-4">
            <Search className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black">Cek Transaksi</h2>
          <p className="text-sm text-muted-foreground font-semibold mt-2">
            Masukkan kode transaksi untuk melihat status pesanan Anda
          </p>
        </div>

        {/* Search input */}
        <div className="flex gap-3 mb-6">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            onKeyDown={(e) => e.key === 'Enter' && handleCheck()}
            className="neu-input flex-1 px-4 py-3 text-sm font-bold font-mono placeholder:font-sans"
            placeholder="TRX-XXXXXXXX"
            maxLength={12}
          />
          <button
            onClick={handleCheck}
            disabled={!code.trim() || loading}
            className={`neu-btn px-5 py-3 text-sm flex items-center gap-2 shrink-0 ${
              !code.trim() || loading ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Search className="w-4 h-4" />
            )}
            Cek
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-neu-red/10 border-3 border-neu-red rounded-xl p-4 flex items-center gap-3">
            <XCircle className="w-6 h-6 text-neu-red shrink-0" />
            <div>
              <p className="font-black text-neu-red">Transaksi Tidak Ditemukan</p>
              <p className="text-xs text-muted-foreground font-semibold mt-0.5">
                Pastikan kode transaksi yang Anda masukkan sudah benar
              </p>
            </div>
          </div>
        )}

        {/* Result */}
        {result && (
          <div className="space-y-4">
            {/* Status badge */}
            <div className="flex items-center justify-center">
              <div className={`neu-badge text-sm px-4 py-2 flex items-center gap-2 ${getStatusInfo(result.status).color}`}>
                {getStatusInfo(result.status).icon}
                {getStatusInfo(result.status).label}
              </div>
            </div>

            {/* Download link - only for digital products with success status */}
            {result.downloadLink && (
              <div className="bg-neu-green/15 border-3 border-neu-green rounded-xl p-5 text-center">
                <div className="w-14 h-14 bg-neu-green border-3 border-[#1a1a1a] rounded-full flex items-center justify-center mx-auto shadow-[3px_3px_0_0_#1a1a1a] mb-3">
                  <Download className="w-7 h-7 text-[#1a1a1a]" />
                </div>
                <p className="font-black text-lg">Link Download Tersedia!</p>
                <p className="text-xs text-muted-foreground font-semibold mt-1 mb-4">
                  Pembayaran telah dikonfirmasi. Klik tombol di bawah untuk mengunduh produk digital Anda.
                </p>
                <a
                  href={result.downloadLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="neu-btn-green px-6 py-3 flex items-center justify-center gap-2 w-full"
                >
                  <Download className="w-5 h-5" />
                  Download Produk
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}

            {/* Digital product but not yet approved */}
            {isDigitalProduct && result.status !== 'success' && result.status !== 'completed' && (
              <div className="bg-neu-yellow/15 border-2 border-neu-yellow rounded-xl p-4 flex items-start gap-3">
                <Download className="w-5 h-5 text-neu-orange shrink-0 mt-0.5" />
                <div>
                  <p className="font-black text-sm">Produk Digital</p>
                  <p className="text-xs text-muted-foreground font-semibold mt-0.5">
                    {result.status === 'pending' 
                      ? 'Link download akan tersedia setelah pembayaran dikonfirmasi oleh admin.'
                      : result.status === 'processing'
                      ? 'Pesanan sedang diproses. Link download akan tersedia setelah admin menyetujui pesanan Anda.'
                      : 'Link download akan tersedia setelah transaksi disetujui.'
                    }
                  </p>
                </div>
              </div>
            )}

            {/* Transaction details */}
            <div className="neu-card-static p-5 space-y-4">
              {/* Transaction code */}
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-muted-foreground">Kode Transaksi</span>
                <span className="font-black font-mono text-neu-pink">{result.transactionCode}</span>
              </div>

              <div className="border-t-2 border-dashed border-gray-200" />

              {/* Buyer info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground">Nama Pembeli</p>
                  <p className="font-black">{result.customerName}</p>
                </div>
              </div>

              {/* Product info */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0 overflow-hidden">
                  {result.product?.imageUrl ? (
                    <img src={result.product.imageUrl} alt={result.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <Package className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-muted-foreground">Produk</p>
                  <p className="font-black truncate">{result.product?.name || 'Produk tidak ditemukan'}</p>
                  {result.product?.type === 'digital' && (
                    <span className="neu-badge bg-neu-blue text-white text-[9px] mt-0.5">
                      <Download className="w-2.5 h-2.5" /> Digital
                    </span>
                  )}
                </div>
              </div>

              {/* Variant info */}
              {result.variant && (
                <div className="flex items-center justify-between bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3">
                  <div>
                    <p className="text-xs font-bold text-muted-foreground">Varian</p>
                    <p className="font-black">{result.variant.name}</p>
                  </div>
                  <p className="text-lg font-black">{formatPrice(result.variant.price)}</p>
                </div>
              )}

              {/* Payment method */}
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-muted-foreground">Metode Pembayaran</p>
                  <p className="font-black">{result.paymentMethod}</p>
                </div>
              </div>

              {/* Date */}
              <div className="flex items-center justify-between text-xs text-muted-foreground font-semibold">
                <span>Tanggal Pesanan</span>
                <span>{new Date(result.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              </div>
            </div>

            {/* Help text */}
            <div className="bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-muted-foreground" />
              <p className="text-xs font-semibold text-muted-foreground">
                {isDigitalProduct 
                  ? 'Untuk produk digital, link download hanya akan muncul setelah admin menyetujui transaksi Anda. Hubungi admin melalui WhatsApp jika ada pertanyaan.'
                  : 'Jika ada pertanyaan tentang pesanan Anda, silakan hubungi admin melalui WhatsApp dengan menyertakan kode transaksi.'
                }
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
