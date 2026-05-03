'use client'

import { useStore } from '@/lib/store'
import { useState, useEffect, useRef, useCallback } from 'react'
import { formatPrice, getProductColor, getProductIcon } from './ProductCard'
import OrderLoading from './OrderLoading'
import {
  ArrowLeft,
  MessageCircle,
  CheckCircle,
  Shield,
  QrCode,
  Smartphone,
  Building2,
  Download,
  FileDigit,
} from 'lucide-react'

export default function ProductDetail() {
  const { products, selectedProductId, settings, paymentMethods, fetchPaymentMethods, setCurrentView, setSelectedProductId, user } = useStore()
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showOrderLoading, setShowOrderLoading] = useState(false)
  const [orderResult, setOrderResult] = useState<any>(null)
  const [qrisQrCode, setQrisQrCode] = useState<string | null>(null)
  const [qrisLoading, setQrisLoading] = useState(false)
  const qrisImgRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    fetchPaymentMethods()
  }, [])

  // Derive product and related values FIRST (before any callbacks/effects that use them)
  const product = products.find((p) => p.id === selectedProductId)

  const enabledMethods = paymentMethods.filter((m) => m.enabled)
  const qrisMethods = enabledMethods.filter((m) => m.type === 'qris')
  const ewalletMethods = enabledMethods.filter((m) => m.type === 'ewallet')
  const bankMethods = enabledMethods.filter((m) => m.type === 'bank')

  // Now safe to use product-derived values in callbacks/effects
  const isDigital = product?.type === 'digital'
  const color = isDigital ? '#6CB4EE' : (product ? getProductColor(product.name) : '#FFE156')
  const icon = isDigital ? '💾' : (product ? getProductIcon(product.name) : '📱')
  const selected = product?.variants.find((v) => v.id === selectedVariant)
  const hasImage = product?.imageUrl && product.imageUrl.trim() !== ''

  // Download QRIS handler - now safe because `selected`, `product`, `qrisMethods` are declared above
  const handleDownloadQris = useCallback(() => {
    if (!qrisQrCode || !selected) return

    const triggerDownload = (dataUrl: string, filename: string) => {
      const link = document.createElement('a')
      link.download = filename
      link.href = dataUrl
      link.click()
    }

    const renderQrisCanvas = (img: HTMLImageElement) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const padding = 40
      const headerHeight = 60
      const footerHeight = 80
      const qrSize = Math.max(img.width, img.height)

      canvas.width = qrSize + padding * 2
      canvas.height = qrSize + padding * 2 + headerHeight + footerHeight

      // White background
      ctx.fillStyle = '#FFFFFF'
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Header text
      ctx.fillStyle = '#1a1a1a'
      ctx.font = 'bold 18px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('QRIS Pembayaran', canvas.width / 2, padding + 24)

      // Amount text
      ctx.fillStyle = '#e84c88'
      ctx.font = 'bold 16px sans-serif'
      ctx.fillText(formatPrice(selected.price), canvas.width / 2, padding + 48)

      // QR Code image centered
      const qrX = (canvas.width - img.width) / 2
      const qrY = padding + headerHeight
      ctx.drawImage(img, qrX, qrY, img.width, img.height)

      // Footer text
      ctx.fillStyle = '#1a1a1a'
      ctx.font = '12px sans-serif'
      ctx.textAlign = 'center'
      const footerY = qrY + img.height + 28
      ctx.fillText(product?.name || '', canvas.width / 2, footerY)
      ctx.fillStyle = '#888888'
      ctx.font = '10px sans-serif'
      ctx.fillText('Scan QRIS ini untuk melakukan pembayaran', canvas.width / 2, footerY + 20)

      // Dynamic badge
      const qrisMethod = qrisMethods.find((m) => m.id === paymentMethod)
      if (qrisMethod?.qrisMode === 'dynamic') {
        ctx.fillStyle = '#22c55e'
        ctx.font = 'bold 11px sans-serif'
        ctx.fillText('✓ QRIS Dinamis - Nominal Otomatis', canvas.width / 2, footerY + 42)
      }

      // Generate filename
      const filename = `QRIS-${(product?.name || 'pembayaran').replace(/[^a-zA-Z0-9]/g, '-')}-${selected.name.replace(/[^a-zA-Z0-9]/g, '-')}.png`

      try {
        triggerDownload(canvas.toDataURL('image/png'), filename)
      } catch {
        triggerDownload(qrisQrCode, filename)
      }
    }

    if (qrisQrCode.startsWith('data:')) {
      const img = new Image()
      img.onload = () => renderQrisCanvas(img)
      img.src = qrisQrCode
    } else {
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.onload = () => renderQrisCanvas(img)
      img.onerror = () => {
        const filename = `QRIS-${(product?.name || 'pembayaran').replace(/[^a-zA-Z0-9]/g, '-')}.png`
        triggerDownload(qrisQrCode, filename)
      }
      img.src = qrisQrCode
    }
  }, [qrisQrCode, selected, product, qrisMethods, paymentMethod])

  // QRIS generation effect - now safe because `product` and `qrisMethods` are above
  useEffect(() => {
    const generateQris = async () => {
      const isQrisSelected = qrisMethods.some((m) => m.id === paymentMethod)
      if (!isQrisSelected || !selectedVariant) {
        setQrisQrCode(null)
        return
      }
      
      const qrisMethod = qrisMethods.find((m) => m.id === paymentMethod)
      if (!qrisMethod) return

      if (qrisMethod.qrisMode === 'dynamic' && qrisMethod.qrisString) {
        const variant = product?.variants.find((v) => v.id === selectedVariant)
        if (!variant) return
        
        setQrisLoading(true)
        try {
          const res = await fetch('/api/qris/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              amount: variant.price,
              paymentMethodId: qrisMethod.id,
            }),
          })
          const data = await res.json()
          if (res.ok && data.qrCode) {
            setQrisQrCode(data.qrCode)
          } else {
            setQrisQrCode(null)
          }
        } catch (error) {
          console.error('Failed to generate QRIS:', error)
          setQrisQrCode(null)
        } finally {
          setQrisLoading(false)
        }
      } else if (qrisMethod.imageUrl) {
        setQrisQrCode(qrisMethod.imageUrl)
      } else {
        setQrisQrCode(null)
      }
    }
    generateQris()
  }, [paymentMethod, selectedVariant, qrisMethods, product])

  const handleSubmit = async () => {
    if (!customerName || !customerEmail || !customerPhone || !paymentMethod || !selectedVariant) return
    setShowOrderLoading(true)
  }

  const handleOrderLoadingComplete = useCallback(async () => {
    setShowOrderLoading(false)
    setIsSubmitting(true)
    if (!product) return
    try {
      const methodObj = enabledMethods.find((m) => m.id === paymentMethod)
      const methodName = methodObj ? methodObj.name : paymentMethod

      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          paymentMethod: methodName,
          productId: product.id,
          variantId: selectedVariant,
          userId: user?.id || null,
        }),
      })

      if (res.ok) {
        const order = await res.json()
        setOrderResult({ ...order, methodName })

        const waNumber = settings.whatsappNumber || '6281234567890'
        const productTypeLabel = isDigital ? '📱 Produk Digital' : '⭐ Aplikasi Premium'
        const message = `🛒 *PESANAN BARU*

📋 *Detail Pesanan:*
━━━━━━━━━━━━━━
👤 Nama: ${customerName}
📧 Email: ${customerEmail}
📱 WhatsApp: ${customerPhone}
📦 Produk: ${product.name}
🏷️ Tipe: ${productTypeLabel}
🏷️ Varian: ${selected?.name}
💰 Harga: ${formatPrice(selected?.price || 0)}
💳 Pembayaran: ${methodName}
🔑 Kode Transaksi: *${order.transactionCode}*
━━━━━━━━━━━━━━

${isDigital ? '📥 Produk digital - link download akan diberikan setelah pembayaran dikonfirmasi.' : 'Mohon konfirmasi pesanan ini. Terima kasih! 🙏'}`

        window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank')
      }
    } catch (error) {
      console.error('Failed to create order:', error)
    } finally {
      setIsSubmitting(false)
    }
  }, [customerName, customerEmail, customerPhone, paymentMethod, selectedVariant, enabledMethods, product, selected, isDigital, user, settings])

  // Early return for no product - AFTER all hooks
  if (!product) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-12 text-center">
        <div className="neu-card-static p-12">
          <p className="text-5xl mb-4">😕</p>
          <p className="text-xl font-black">Produk Tidak Ditemukan</p>
          <button onClick={() => { setCurrentView('store'); setSelectedProductId(null) }} className="neu-btn mt-6 px-6 py-3">Kembali ke Toko</button>
        </div>
      </div>
    )
  }

  // Show order success
  if (orderResult) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="neu-card-static p-8 max-w-lg mx-auto text-center">
          <div className="w-20 h-20 bg-neu-green border-3 border-[#1a1a1a] rounded-full flex items-center justify-center mx-auto shadow-[4px_4px_0_0_#1a1a1a]">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black mt-6">Pesanan Berhasil!</h2>
          <p className="text-muted-foreground font-semibold mt-2">
            Pesanan Anda telah dibuat. Silakan lakukan pembayaran dan konfirmasi ke admin.
          </p>

          {isDigital && (
            <div className="bg-neu-blue/10 border-3 border-neu-blue rounded-xl p-4 mt-4 text-left">
              <div className="flex items-start gap-2">
                <FileDigit className="w-5 h-5 text-neu-blue shrink-0 mt-0.5" />
                <div>
                  <p className="font-black text-sm text-neu-blue">Produk Digital</p>
                  <p className="text-xs font-semibold text-muted-foreground mt-0.5">
                    Link download akan tersedia setelah admin mengkonfirmasi pembayaran Anda. Cek status transaksi secara berkala.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Order summary with product image */}
          <div className="neu-card-static p-4 mt-6 text-left">
            <div className="flex items-start gap-4 mb-3">
              <div className="w-16 h-16 rounded-xl border-3 border-[#1a1a1a] shrink-0 overflow-hidden" style={{ background: color }}>
                {hasImage ? (
                  <img src={product.imageUrl!} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-2xl">{icon}</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-black truncate">{product.name}</p>
                <p className="text-sm font-bold text-muted-foreground">{selected?.name}</p>
                {isDigital && <span className="neu-badge bg-neu-blue text-white text-[10px] mt-1"><Download className="w-3 h-3" /> Digital</span>}
              </div>
            </div>
            <div className="space-y-2 text-sm border-t-2 border-dashed border-gray-200 pt-3">
              <div className="flex justify-between"><span className="font-bold text-muted-foreground">Kode Transaksi</span><span className="font-black text-neu-pink">{orderResult.transactionCode}</span></div>
              <div className="flex justify-between"><span className="font-bold text-muted-foreground">Total</span><span className="font-black text-lg">{formatPrice(selected?.price || 0)}</span></div>
              <div className="flex justify-between"><span className="font-bold text-muted-foreground">Pembayaran</span><span className="font-bold">{orderResult.methodName}</span></div>
            </div>
          </div>

          {/* QRIS display on order success - show if payment was QRIS */}
          {qrisQrCode && qrisMethods.some((m) => m.name === orderResult.methodName) && (
            <div className="neu-card-static p-4 mt-4 text-center">
              <p className="font-black text-sm mb-1">Scan QRIS untuk pembayaran</p>
              <p className="text-xs font-bold text-neu-pink mb-3">Nominal: {formatPrice(selected?.price || 0)}</p>
              <img
                src={qrisQrCode}
                alt="QRIS Pembayaran"
                className="max-w-[200px] mx-auto border-3 border-[#1a1a1a] rounded-lg shadow-[3px_3px_0_0_#1a1a1a]"
              />
              {qrisMethods.find((m) => m.id === paymentMethod)?.qrisMode === 'dynamic' && (
                <p className="text-[10px] font-bold text-neu-green mt-2 flex items-center justify-center gap-1">
                  <CheckCircle className="w-3 h-3" /> QRIS Dinamis - Nominal otomatis
                </p>
              )}
              <button
                onClick={handleDownloadQris}
                className="mt-3 px-4 py-2.5 bg-neu-yellow border-3 border-[#1a1a1a] rounded-xl shadow-[3px_3px_0_0_#1a1a1a] font-bold text-sm inline-flex items-center justify-center gap-2 hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#1a1a1a] active:translate-y-0 active:shadow-[1px_1px_0_0_#1a1a1a] transition-all"
              >
                <Download className="w-4 h-4" />
                Unduh QRIS
              </button>
            </div>
          )}

          <div className="flex flex-col gap-3 mt-6">
            <button
              onClick={() => {
                const waNumber = settings.whatsappNumber || '6281234567890'
                const msg = `Halo admin, saya ingin konfirmasi pembayaran untuk kode transaksi *${orderResult.transactionCode}*.`
                window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(msg)}`, '_blank')
              }}
              className="neu-btn-green px-6 py-3 flex items-center justify-center gap-2 w-full"
            >
              <MessageCircle className="w-5 h-5" />
              Konfirmasi Pembayaran
            </button>
            <button onClick={() => { setCurrentView('store'); setSelectedProductId(null); setOrderResult(null) }} className="neu-btn-outline px-6 py-3 w-full">Kembali Belanja</button>
            <button onClick={() => { setCurrentView('cek-transaksi'); setSelectedProductId(null); setOrderResult(null) }} className="neu-btn px-6 py-3 w-full flex items-center justify-center gap-2">📋 Cek Status Transaksi</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Order Loading Animation */}
      {showOrderLoading && <OrderLoading onComplete={handleOrderLoadingComplete} />}

      <button onClick={() => { setCurrentView('store'); setSelectedProductId(null) }} className="neu-btn-outline px-4 py-2 text-sm flex items-center gap-2 mb-6">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Product info */}
        <div>
          <div className="neu-card-static overflow-hidden">
            {/* Product image - 1:1 square format */}
            <div className="relative aspect-square flex items-center justify-center border-b-3 border-[#1a1a1a] overflow-hidden" style={{ background: color }}>
              {hasImage ? (
                <img
                  src={product.imageUrl!}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-7xl drop-shadow-lg">{icon}</span>
              )}
              {/* Digital product badge overlay */}
              {isDigital && (
                <div className="absolute top-3 left-3 z-10">
                  <span className="neu-badge bg-neu-blue text-white flex items-center gap-1">
                    <Download className="w-3.5 h-3.5" /> Produk Digital
                  </span>
                </div>
              )}
            </div>
            <div className="p-5">
              {product.badges?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {product.badges.map((pb: any) => {
                    const badge = pb.badge
                    const isGradient = !!(badge.gradientFrom && badge.gradientTo)
                    const bgStyle = isGradient
                      ? { background: `linear-gradient(135deg, ${badge.gradientFrom}, ${badge.gradientTo})` }
                      : { background: badge.color }
                    return (
                      <span
                        key={badge.id}
                        className="neu-badge-animated text-white"
                        style={bgStyle}
                      >
                        {badge.iconType === 'gif' && badge.gifUrl ? (
                          <span className="neu-badge-gif">
                            <img src={badge.gifUrl} alt="" className="w-4 h-4 object-contain" />
                          </span>
                        ) : badge.icon ? (
                          <span>{badge.icon}</span>
                        ) : null}
                        {badge.name}
                      </span>
                    )
                  })}
                </div>
              )}
              <h2 className="text-2xl font-black">{product.name}</h2>
              <div className="flex items-center gap-2 mt-1">
                {product.category && <p className="text-sm font-bold text-muted-foreground">{product.category.icon} {product.category.name}</p>}
                {isDigital && <span className="neu-badge bg-neu-blue text-white text-[10px]"><Download className="w-3 h-3" /> Digital</span>}
              </div>
              {product.description && (<div className="mt-4"><h3 className="font-black text-sm mb-1">📋 Deskripsi</h3><p className="text-sm text-muted-foreground font-medium leading-relaxed">{product.description}</p></div>)}
              {product.usage && (<div className="mt-4"><h3 className="font-black text-sm mb-1">📝 Cara Penggunaan</h3><p className="text-sm text-muted-foreground font-medium leading-relaxed">{product.usage}</p></div>)}
              
              {/* Digital product info notice */}
              {isDigital && (
                <div className="mt-4 bg-neu-blue/10 border-2 border-neu-blue rounded-xl p-4">
                  <div className="flex items-start gap-3">
                    <FileDigit className="w-5 h-5 text-neu-blue shrink-0 mt-0.5" />
                    <div>
                      <p className="font-black text-sm">Produk Digital</p>
                      <p className="text-xs text-muted-foreground font-semibold mt-1">
                        Setelah checkout dan pembayaran dikonfirmasi admin, link download akan tersedia di halaman Cek Transaksi.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div className="neu-card-static p-5 mt-5">
            <h3 className="font-black mb-3">🏷️ Pilih Varian</h3>
            <div className="grid gap-3">
              {product.variants.map((variant) => (
                <button
                  key={variant.id}
                  onClick={() => setSelectedVariant(variant.id)}
                  className={`w-full text-left p-4 border-3 rounded-xl transition-all ${
                    selectedVariant === variant.id
                      ? 'border-[#1a1a1a] bg-neu-yellow shadow-[4px_4px_0_0_#1a1a1a] -translate-x-0.5 -translate-y-0.5'
                      : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div><p className="font-black">{variant.name}</p><p className="text-xs text-muted-foreground font-semibold">Durasi: {variant.duration} bulan</p></div>
                    <p className="text-lg font-black">{formatPrice(variant.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Checkout form */}
        <div>
          <div className="neu-card-static p-5">
            <h3 className="font-black text-xl mb-1">🛒 Checkout</h3>
            <p className="text-sm text-muted-foreground font-semibold mb-5">Isi data untuk melakukan pemesanan</p>

            {selected && (
              <div className="bg-neu-yellow border-3 border-[#1a1a1a] rounded-xl p-4 mb-5 shadow-[3px_3px_0_0_#1a1a1a]">
                <p className="text-xs font-bold text-muted-foreground mb-2">Ringkasan Pesanan</p>
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl border-3 border-[#1a1a1a] shrink-0 overflow-hidden" style={{ background: color }}>
                    {hasImage ? (
                      <img src={product.imageUrl!} alt={product.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl">{icon}</div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-black truncate">{product.name}</p>
                    <p className="text-sm font-bold text-muted-foreground">{selected.name}</p>
                    {isDigital && <span className="neu-badge bg-neu-blue text-white text-[9px] mt-0.5"><Download className="w-2.5 h-2.5" /> Digital</span>}
                  </div>
                  <p className="text-xl font-black shrink-0">{formatPrice(selected.price)}</p>
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-sm font-black mb-1.5 block">👤 Nama Lengkap</label>
                <input type="text" placeholder="Masukkan nama lengkap" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="neu-input w-full px-4 py-3 text-sm font-semibold" />
              </div>
              <div>
                <label className="text-sm font-black mb-1.5 block">📧 Email <span className="text-neu-pink font-black">*</span></label>
                <input type="email" placeholder="email@example.com" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} className="neu-input w-full px-4 py-3 text-sm font-semibold" />
              </div>
              <div>
                <label className="text-sm font-black mb-1.5 block">📱 Nomor WhatsApp</label>
                <input type="tel" placeholder="08xxxxxxxxxx" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="neu-input w-full px-4 py-3 text-sm font-semibold" />
              </div>

              {/* Payment method */}
              <div>
                <label className="text-sm font-black mb-1.5 block">💳 Metode Pembayaran</label>
                {enabledMethods.length === 0 ? (
                  <div className="bg-neu-cream border-3 border-dashed border-[#1a1a1a] rounded-xl p-4 text-center">
                    <p className="text-sm font-bold text-muted-foreground">Belum ada metode pembayaran tersedia</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* QRIS Section */}
                    {qrisMethods.length > 0 && (
                      <div>
                        <p className="text-xs font-black text-muted-foreground mb-2 flex items-center gap-1"><QrCode className="w-3 h-3" /> QRIS</p>
                        <div className="grid gap-2">
                          {qrisMethods.map((method) => (
                            <button
                              key={method.id}
                              onClick={() => setPaymentMethod(method.id)}
                              className={`w-full text-left p-3 border-3 rounded-xl text-sm font-bold flex items-center gap-3 transition-all ${
                                paymentMethod === method.id
                                  ? 'border-[#1a1a1a] bg-neu-green shadow-[3px_3px_0_0_#1a1a1a] -translate-x-0.5 -translate-y-0.5'
                                  : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a]'
                              }`}
                            >
                              <QrCode className="w-5 h-5 shrink-0" />
                              <span>QRIS - Scan untuk bayar</span>
                            </button>
                          ))}
                        </div>
                        {/* Show QRIS code when selected */}
                        {qrisMethods.some((m) => m.id === paymentMethod) && (
                          <div className="neu-card-static p-4 mt-2 text-center">
                            {qrisLoading ? (
                              <div className="flex flex-col items-center gap-2 py-4">
                                <div className="w-6 h-6 border-3 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" />
                                <p className="text-xs font-bold text-muted-foreground">Generating QRIS...</p>
                              </div>
                            ) : qrisQrCode ? (
                              <>
                                <p className="font-black text-sm mb-1">Scan QRIS untuk pembayaran</p>
                                {selected && (
                                  <p className="text-xs font-bold text-neu-pink mb-3">Nominal: {formatPrice(selected.price)}</p>
                                )}
                                <img
                                  ref={qrisImgRef}
                                  src={qrisQrCode}
                                  alt="QRIS"
                                  className="max-w-[220px] mx-auto border-3 border-[#1a1a1a] rounded-lg shadow-[3px_3px_0_0_#1a1a1a]"
                                />
                                {qrisMethods.find((m) => m.id === paymentMethod)?.qrisMode === 'dynamic' && (
                                  <p className="text-[10px] font-bold text-neu-green mt-2 flex items-center justify-center gap-1">
                                    <CheckCircle className="w-3 h-3" /> QRIS Dinamis - Nominal otomatis
                                  </p>
                                )}
                                <button
                                  onClick={handleDownloadQris}
                                  className="mt-3 px-4 py-2.5 bg-neu-yellow border-3 border-[#1a1a1a] rounded-xl shadow-[3px_3px_0_0_#1a1a1a] font-bold text-sm flex items-center justify-center gap-2 mx-auto hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_#1a1a1a] active:translate-y-0 active:shadow-[1px_1px_0_0_#1a1a1a] transition-all"
                                >
                                  <Download className="w-4 h-4" />
                                  Unduh QRIS
                                </button>
                              </>
                            ) : (
                              <div className="bg-neu-cream border-2 border-dashed border-[#1a1a1a] rounded-lg p-4 text-center">
                                <QrCode className="w-8 h-8 mx-auto text-gray-300 mb-1" />
                                <p className="text-xs font-bold text-muted-foreground">QRIS belum dikonfigurasi</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* E-Wallet Section */}
                    {ewalletMethods.length > 0 && (
                      <div>
                        <p className="text-xs font-black text-muted-foreground mb-2 flex items-center gap-1"><Smartphone className="w-3 h-3" /> E-Wallet</p>
                        <div className="grid grid-cols-2 gap-2">
                          {ewalletMethods.map((method) => (
                            <button
                              key={method.id}
                              onClick={() => setPaymentMethod(method.id)}
                              className={`p-3 border-3 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                                paymentMethod === method.id
                                  ? 'border-[#1a1a1a] bg-neu-green shadow-[3px_3px_0_0_#1a1a1a] -translate-x-0.5 -translate-y-0.5'
                                  : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a]'
                              }`}
                            >
                              <span className="text-base">{method.icon || '📱'}</span>
                              <span className="truncate">{method.name}</span>
                            </button>
                          ))}
                        </div>
                        {ewalletMethods.find((m) => m.id === paymentMethod)?.accountNo && (
                          <div className="bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3 mt-2">
                            <p className="text-xs font-bold">
                              Transfer ke: <span className="font-black">{ewalletMethods.find((m) => m.id === paymentMethod)?.accountNo}</span>
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Bank Transfer Section */}
                    {bankMethods.length > 0 && (
                      <div>
                        <p className="text-xs font-black text-muted-foreground mb-2 flex items-center gap-1"><Building2 className="w-3 h-3" /> Bank Transfer</p>
                        <div className="grid gap-2">
                          {bankMethods.map((method) => (
                            <button
                              key={method.id}
                              onClick={() => setPaymentMethod(method.id)}
                              className={`w-full text-left p-3 border-3 rounded-xl text-sm font-bold flex items-center gap-3 transition-all ${
                                paymentMethod === method.id
                                  ? 'border-[#1a1a1a] bg-neu-green shadow-[3px_3px_0_0_#1a1a1a] -translate-x-0.5 -translate-y-0.5'
                                  : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a]'
                              }`}
                            >
                              <div
                                className="w-8 h-8 border-2 border-[#1a1a1a] rounded-md flex items-center justify-center text-sm shrink-0"
                                style={{ background: method.color || '#f5f0e8' }}
                              >
                                {method.icon || '🏦'}
                              </div>
                              <div className="min-w-0">
                                <p className="font-black truncate">{method.name}</p>
                                {method.accountNo && (
                                  <p className="text-xs text-muted-foreground font-semibold truncate">{method.accountNo} {method.accountName ? `a/n ${method.accountName}` : ''}</p>
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={!customerName || !customerEmail || !customerPhone || !paymentMethod || !selectedVariant || isSubmitting}
                className={`w-full py-4 text-base flex items-center justify-center gap-2 ${
                  !customerName || !customerEmail || !customerPhone || !paymentMethod || !selectedVariant
                    ? 'bg-gray-300 border-3 border-[#1a1a1a] rounded-xl font-bold cursor-not-allowed opacity-50'
                    : 'neu-btn-pink'
                }`}
              >
                {isSubmitting ? (
                  <><div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" /> Memproses...</>
                ) : (
                  <><MessageCircle className="w-5 h-5" /> Pesan via WhatsApp</>
                )}
              </button>

              <div className="flex items-start gap-2 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3">
                <Shield className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-muted-foreground">
                  {isDigital 
                    ? 'Setelah checkout, Anda akan diarahkan ke WhatsApp admin untuk konfirmasi pembayaran. Link download akan tersedia setelah pembayaran dikonfirmasi.'
                    : 'Setelah checkout, Anda akan diarahkan ke WhatsApp admin untuk konfirmasi pembayaran. Kode transaksi akan digenerate otomatis.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
