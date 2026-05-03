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
  Copy,
  Mail,
  Phone,
  User,
  ChevronRight,
  Info,
  Clock,
} from 'lucide-react'

type CheckoutStep = 'form' | 'payment' | 'success'

export default function ProductDetail() {
  const { products, selectedProductId, settings, paymentMethods, fetchPaymentMethods, setCurrentView, setSelectedProductId, user } = useStore()

  // Step management
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('form')

  // Form fields (Step 1)
  const [selectedVariant, setSelectedVariant] = useState<string | null>(null)
  const [customerName, setCustomerName] = useState('')
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')

  // Payment fields (Step 2)
  const [paymentMethod, setPaymentMethod] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showOrderLoading, setShowOrderLoading] = useState(false)
  const [orderResult, setOrderResult] = useState<any>(null)

  // QRIS state
  const [qrisQrCode, setQrisQrCode] = useState<string | null>(null)
  const [qrisLoading, setQrisLoading] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)
  const qrisImgRef = useRef<HTMLImageElement>(null)

  // Tutorial expand state
  const [expandedTutorial, setExpandedTutorial] = useState<string | null>(null)

  useEffect(() => {
    fetchPaymentMethods()
  }, [])

  // Derive product and related values
  const product = products.find((p) => p.id === selectedProductId)

  const enabledMethods = paymentMethods.filter((m) => m.enabled)
  const qrisMethods = enabledMethods.filter((m) => m.type === 'qris')
  const ewalletMethods = enabledMethods.filter((m) => m.type === 'ewallet')
  const bankMethods = enabledMethods.filter((m) => m.type === 'bank')

  const isDigital = product?.type === 'digital'
  const color = isDigital ? '#6CB4EE' : (product ? getProductColor(product.name) : '#FFE156')
  const icon = isDigital ? '💾' : (product ? getProductIcon(product.name) : '📱')
  const selected = product?.variants.find((v) => v.id === selectedVariant)
  const hasImage = product?.imageUrl && product.imageUrl.trim() !== ''

  // Get selected payment method object
  const selectedPaymentMethod = enabledMethods.find((m) => m.id === paymentMethod)
  const selectedPaymentMethodName = selectedPaymentMethod?.name || ''

  // Download QRIS handler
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

  // QRIS generation effect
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

  // Copy transaction code handler
  const handleCopyCode = useCallback(async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    } catch {
      // Fallback
      const textarea = document.createElement('textarea')
      textarea.value = code
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    }
  }, [])

  // Step 1 → Step 2: Create order
  const handleLanjutPembayaran = () => {
    if (!customerName || !customerEmail || !customerPhone || !selectedVariant) return
    setShowOrderLoading(true)
  }

  const handleOrderLoadingComplete = useCallback(async () => {
    setShowOrderLoading(false)
    setIsSubmitting(true)
    if (!product) return
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          paymentMethod: 'Belum Dipilih',
          productId: product.id,
          variantId: selectedVariant,
          userId: user?.id || null,
        }),
      })

      if (res.ok) {
        const order = await res.json()
        setOrderResult(order)
        setCheckoutStep('payment')
      }
    } catch (error) {
      console.error('Failed to create order:', error)
    } finally {
      setIsSubmitting(false)
    }
  }, [customerName, customerEmail, customerPhone, selectedVariant, product, user])

  // WhatsApp confirmation handler
  const handleWhatsAppConfirm = useCallback(() => {
    if (!orderResult || !product || !selected) return
    // Update payment method on server
    if (selectedPaymentMethodName && selectedPaymentMethodName !== 'Belum Dipilih') {
      fetch(`/api/orders/${orderResult.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod: selectedPaymentMethodName }),
      }).catch((err) => console.error('Failed to update payment method:', err))
    }
    const waNumber = settings.whatsappNumber || '6281234567890'
    const productTypeLabel = isDigital ? 'Produk Digital' : 'Aplikasi Premium'
    const message = `Halo admin, saya ingin konfirmasi pembayaran.

📋 *Detail Pesanan:*
━━━━━━━━━━━━━━
👤 Nama: ${customerName}
📧 Email: ${customerEmail}
📱 WhatsApp: ${customerPhone}
📦 Produk: ${product.name}
🏷️ Tipe: ${productTypeLabel}
🏷️ Varian: ${selected.name}
💰 Harga: ${formatPrice(selected.price)}
💳 Pembayaran: ${selectedPaymentMethodName || 'Belum dipilih'}
🔑 Kode Transaksi: *${orderResult.transactionCode}*
━━━━━━━━━━━━━━

Mohon konfirmasi pesanan ini. Terima kasih! 🙏`

    window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`, '_blank')
  }, [orderResult, product, selected, customerName, customerEmail, customerPhone, isDigital, selectedPaymentMethodName, settings])

  // Reset and go back to store
  const handleBackToStore = useCallback(() => {
    setCurrentView('store')
    setSelectedProductId(null)
    setOrderResult(null)
    setCheckoutStep('form')
    setSelectedVariant(null)
    setCustomerName('')
    setCustomerEmail('')
    setCustomerPhone('')
    setPaymentMethod('')
    setQrisQrCode(null)
  }, [setCurrentView, setSelectedProductId])

  // Go to check transaction
  const handleCekStatus = useCallback(() => {
    setCurrentView('cek-transaksi')
    setSelectedProductId(null)
    setOrderResult(null)
    setCheckoutStep('form')
  }, [setCurrentView, setSelectedProductId])

  // Get tutorial HTML based on selected payment type
  const getTutorialHtml = useCallback((): string => {
    if (!selectedPaymentMethod) return ''
    if (selectedPaymentMethod.type === 'qris') return settings.tutorialQris || ''
    if (selectedPaymentMethod.type === 'ewallet') return settings.tutorialEwallet || ''
    if (selectedPaymentMethod.type === 'bank') return settings.tutorialBank || ''
    return ''
  }, [selectedPaymentMethod, settings])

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

  // ============================
  // SUCCESS STATE
  // ============================
  if (checkoutStep === 'success') {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="neu-card-static p-8 max-w-lg mx-auto text-center">
          <div className="w-20 h-20 bg-neu-green border-3 border-[#1a1a1a] rounded-full flex items-center justify-center mx-auto shadow-[4px_4px_0_0_#1a1a1a]">
            <CheckCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-black mt-6">Transaksi Berhasil!</h2>
          <p className="text-muted-foreground font-semibold mt-2">
            Transaksi berhasil! Silakan cek email Anda untuk melihat detail produk.
          </p>

          {/* Transaction code */}
          {orderResult && (
            <div className="neu-card-static p-4 mt-6">
              <div className="flex items-center justify-between gap-3">
                <div className="text-left">
                  <p className="text-xs font-bold text-muted-foreground">Kode Transaksi</p>
                  <p className="text-lg font-black text-neu-pink">{orderResult.transactionCode}</p>
                </div>
                <button
                  onClick={() => handleCopyCode(orderResult.transactionCode)}
                  className="px-3 py-2 bg-neu-yellow border-3 border-[#1a1a1a] rounded-xl shadow-[2px_2px_0_0_#1a1a1a] font-bold text-sm flex items-center gap-1.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_#1a1a1a] active:translate-y-0 active:shadow-[1px_1px_0_0_#1a1a1a] transition-all shrink-0"
                >
                  {copiedCode ? <CheckCircle className="w-4 h-4 text-neu-green" /> : <Copy className="w-4 h-4" />}
                  {copiedCode ? 'Tersalin!' : 'Salin'}
                </button>
              </div>
            </div>
          )}

          {/* Order summary card */}
          <div className="neu-card-static p-4 mt-4 text-left">
            <div className="flex items-start gap-4 mb-3">
              <div className="w-14 h-14 rounded-xl border-3 border-[#1a1a1a] shrink-0 overflow-hidden" style={{ background: color }}>
                {hasImage ? (
                  <img src={product.imageUrl!} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xl">{icon}</div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-black truncate">{product.name}</p>
                <p className="text-sm font-bold text-muted-foreground">{selected?.name}</p>
                {isDigital && <span className="neu-badge bg-neu-blue text-white text-[10px] mt-1"><Download className="w-3 h-3" /> Digital</span>}
              </div>
            </div>
            <div className="space-y-2 text-sm border-t-2 border-dashed border-gray-200 pt-3">
              <div className="flex justify-between"><span className="font-bold text-muted-foreground">Total</span><span className="font-black text-lg">{formatPrice(selected?.price || 0)}</span></div>
              {selectedPaymentMethodName && (
                <div className="flex justify-between"><span className="font-bold text-muted-foreground">Pembayaran</span><span className="font-bold">{selectedPaymentMethodName}</span></div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 mt-6">
            <button
              onClick={handleWhatsAppConfirm}
              className="neu-btn-green px-6 py-3 flex items-center justify-center gap-2 w-full"
            >
              <MessageCircle className="w-5 h-5" />
              Konfirmasi via WhatsApp
            </button>
            <button onClick={handleBackToStore} className="neu-btn-outline px-6 py-3 w-full">Kembali Belanja</button>
            <button onClick={handleCekStatus} className="neu-btn px-6 py-3 w-full flex items-center justify-center gap-2">
              <Clock className="w-5 h-5" /> Cek Status Transaksi
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ============================
  // STEP 2 – PAYMENT PAGE
  // ============================
  if (checkoutStep === 'payment') {
    const tutorialHtml = getTutorialHtml()

    return (
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Order Loading Animation */}
        {showOrderLoading && <OrderLoading onComplete={handleOrderLoadingComplete} />}

        {/* Back button to Step 1 */}
        <button
          onClick={() => {
            setCheckoutStep('form')
            setPaymentMethod('')
            setQrisQrCode(null)
          }}
          className="neu-btn-outline px-4 py-2 text-sm flex items-center gap-2 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Form
        </button>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-6">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-neu-green border-3 border-[#1a1a1a] rounded-full flex items-center justify-center font-black text-sm shadow-[2px_2px_0_0_#1a1a1a]">
              <CheckCircle className="w-4 h-4" />
            </div>
            <span className="font-black text-sm">Data Pesanan</span>
          </div>
          <div className="w-8 h-1 bg-[#1a1a1a] rounded" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-neu-yellow border-3 border-[#1a1a1a] rounded-full flex items-center justify-center font-black text-sm shadow-[2px_2px_0_0_#1a1a1a]">2</div>
            <span className="font-black text-sm">Pembayaran</span>
          </div>
          <div className="w-8 h-1 bg-gray-300 rounded" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gray-200 border-3 border-[#1a1a1a] rounded-full flex items-center justify-center font-black text-sm text-muted-foreground">3</div>
            <span className="font-bold text-sm text-muted-foreground">Selesai</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Order details */}
          <div className="space-y-5">
            {/* Order summary card */}
            <div className="neu-card-static p-5">
              <h3 className="font-black text-lg mb-4 flex items-center gap-2">
                <Info className="w-5 h-5" /> Detail Pesanan
              </h3>

              {/* Product info */}
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-xl border-3 border-[#1a1a1a] shrink-0 overflow-hidden shadow-[3px_3px_0_0_#1a1a1a]" style={{ background: color }}>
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

              {/* Price */}
              <div className="bg-neu-yellow border-3 border-[#1a1a1a] rounded-xl p-4 shadow-[3px_3px_0_0_#1a1a1a]">
                <div className="flex justify-between items-center">
                  <span className="font-black text-sm">Total Pembayaran</span>
                  <span className="text-xl font-black">{formatPrice(selected?.price || 0)}</span>
                </div>
              </div>

              {/* Transaction code */}
              {orderResult && (
                <div className="mt-4 bg-white border-3 border-[#1a1a1a] rounded-xl p-4 shadow-[2px_2px_0_0_#1a1a1a]">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-muted-foreground flex items-center gap-1">
                        <FileDigit className="w-3 h-3" /> Kode Transaksi
                      </p>
                      <p className="text-lg font-black text-neu-pink">{orderResult.transactionCode}</p>
                    </div>
                    <button
                      onClick={() => handleCopyCode(orderResult.transactionCode)}
                      className="px-3 py-2 bg-neu-yellow border-3 border-[#1a1a1a] rounded-xl shadow-[2px_2px_0_0_#1a1a1a] font-bold text-sm flex items-center gap-1.5 hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_#1a1a1a] active:translate-y-0 active:shadow-[1px_1px_0_0_#1a1a1a] transition-all shrink-0"
                    >
                      {copiedCode ? <CheckCircle className="w-4 h-4 text-neu-green" /> : <Copy className="w-4 h-4" />}
                      {copiedCode ? 'Tersalin!' : 'Salin'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* User data summary */}
            <div className="neu-card-static p-5">
              <h3 className="font-black mb-3 flex items-center gap-2">
                <User className="w-4 h-4" /> Data Pemesan
              </h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <User className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="font-bold text-muted-foreground">Nama:</span>
                  <span className="font-black">{customerName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="font-bold text-muted-foreground">Email:</span>
                  <span className="font-black">{customerEmail}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="font-bold text-muted-foreground">WhatsApp:</span>
                  <span className="font-black">{customerPhone}</span>
                </div>
              </div>
            </div>

            {/* Payment tutorial */}
            {tutorialHtml && selectedPaymentMethod && (
              <div className="neu-card-static p-5">
                <button
                  onClick={() => setExpandedTutorial(expandedTutorial === selectedPaymentMethod.type ? null : selectedPaymentMethod.type)}
                  className="w-full flex items-center justify-between"
                >
                  <h3 className="font-black flex items-center gap-2">
                    <Info className="w-4 h-4" /> Tutorial Pembayaran
                  </h3>
                  <ChevronRight className={`w-4 h-4 transition-transform ${expandedTutorial === selectedPaymentMethod.type ? 'rotate-90' : ''}`} />
                </button>
                {expandedTutorial === selectedPaymentMethod.type && (
                  <div className="mt-3 prose prose-sm max-w-none text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: tutorialHtml }} />
                )}
              </div>
            )}
          </div>

          {/* Right: Payment method selection */}
          <div>
            <div className="neu-card-static p-5">
              <h3 className="font-black text-xl mb-1 flex items-center gap-2">
                💳 Metode Pembayaran
              </h3>
              <p className="text-sm text-muted-foreground font-semibold mb-5">Pilih metode pembayaran yang Anda inginkan</p>

              {enabledMethods.length === 0 ? (
                <div className="bg-neu-cream border-3 border-dashed border-[#1a1a1a] rounded-xl p-4 text-center">
                  <p className="text-sm font-bold text-muted-foreground">Belum ada metode pembayaran tersedia</p>
                </div>
              ) : (
                <div className="space-y-4">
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
                        <div className="neu-card-static p-4 mt-3 text-center">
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

              {/* WhatsApp confirmation button */}
              <button
                onClick={handleWhatsAppConfirm}
                disabled={!paymentMethod}
                className={`w-full py-4 text-base flex items-center justify-center gap-2 mt-6 ${
                  !paymentMethod
                    ? 'bg-gray-300 border-3 border-[#1a1a1a] rounded-xl font-bold cursor-not-allowed opacity-50'
                    : 'neu-btn-green'
                }`}
              >
                <MessageCircle className="w-5 h-5" />
                Konfirmasi via WhatsApp
              </button>

              {/* Complete order button */}
              <button
                onClick={async () => {
                  // Update payment method on server before moving to success
                  if (selectedPaymentMethodName && selectedPaymentMethodName !== 'Belum Dipilih' && orderResult) {
                    try {
                      await fetch(`/api/orders/${orderResult.id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ paymentMethod: selectedPaymentMethodName }),
                      })
                    } catch (err) {
                      console.error('Failed to update payment method:', err)
                    }
                  }
                  setCheckoutStep('success')
                }}
                disabled={!paymentMethod}
                className={`w-full py-4 text-base flex items-center justify-center gap-2 mt-3 ${
                  !paymentMethod
                    ? 'bg-gray-300 border-3 border-[#1a1a1a] rounded-xl font-bold cursor-not-allowed opacity-50'
                    : 'neu-btn-pink'
                }`}
              >
                <CheckCircle className="w-5 h-5" />
                Saya Sudah Bayar
              </button>

              <div className="flex items-start gap-2 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3 mt-4">
                <Shield className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-muted-foreground">
                  Setelah melakukan pembayaran, konfirmasi via WhatsApp agar admin dapat memverifikasi pesanan Anda. Kode transaksi: <strong>{orderResult?.transactionCode}</strong>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ============================
  // STEP 1 – FORM DATA USER & VARIAN
  // ============================
  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      {/* Order Loading Animation */}
      {showOrderLoading && <OrderLoading onComplete={handleOrderLoadingComplete} />}

      {/* Back button */}
      <button onClick={() => { setCurrentView('store'); setSelectedProductId(null) }} className="neu-btn-outline px-4 py-2 text-sm flex items-center gap-2 mb-6">
        <ArrowLeft className="w-4 h-4" /> Kembali
      </button>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-neu-yellow border-3 border-[#1a1a1a] rounded-full flex items-center justify-center font-black text-sm shadow-[2px_2px_0_0_#1a1a1a]">1</div>
          <span className="font-black text-sm">Data Pesanan</span>
        </div>
        <div className="w-8 h-1 bg-gray-300 rounded" />
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-200 border-3 border-[#1a1a1a] rounded-full flex items-center justify-center font-black text-sm text-muted-foreground">2</div>
          <span className="font-bold text-sm text-muted-foreground">Pembayaran</span>
        </div>
        <div className="w-8 h-1 bg-gray-300 rounded" />
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-200 border-3 border-[#1a1a1a] rounded-full flex items-center justify-center font-black text-sm text-muted-foreground">3</div>
          <span className="font-bold text-sm text-muted-foreground">Selesai</span>
        </div>
      </div>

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
              {product.description && (
                <div className="mt-4">
                  <h3 className="font-black text-sm mb-1">📋 Deskripsi</h3>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed">{product.description}</p>
                </div>
              )}
              {product.usage && (
                <div className="mt-4">
                  <h3 className="font-black text-sm mb-1">📝 Cara Penggunaan</h3>
                  <p className="text-sm text-muted-foreground font-medium leading-relaxed">{product.usage}</p>
                </div>
              )}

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
            <h3 className="font-black mb-3">🏷️ Pilih Varian <span className="text-neu-pink text-sm">*</span></h3>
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
                    <div>
                      <p className="font-black">{variant.name}</p>
                      <p className="text-xs text-muted-foreground font-semibold">Durasi: {variant.duration} bulan</p>
                    </div>
                    <p className="text-lg font-black">{formatPrice(variant.price)}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: User form */}
        <div>
          <div className="neu-card-static p-5">
            <h3 className="font-black text-xl mb-1">🛒 Data Pemesan</h3>
            <p className="text-sm text-muted-foreground font-semibold mb-5">Isi data Anda untuk melanjutkan pemesanan</p>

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
                <label className="text-sm font-black mb-1.5 block">
                  <User className="w-3.5 h-3.5 inline mr-1" />
                  Nama Lengkap <span className="text-neu-pink">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Masukkan nama lengkap"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="neu-input w-full px-4 py-3 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="text-sm font-black mb-1.5 block">
                  <Mail className="w-3.5 h-3.5 inline mr-1" />
                  Email <span className="text-neu-pink">*</span>
                </label>
                <input
                  type="email"
                  placeholder="email@example.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="neu-input w-full px-4 py-3 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="text-sm font-black mb-1.5 block">
                  <Phone className="w-3.5 h-3.5 inline mr-1" />
                  Nomor HP/WhatsApp <span className="text-neu-pink">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="neu-input w-full px-4 py-3 text-sm font-semibold"
                />
              </div>

              {/* Submit - Lanjut Pembayaran */}
              <button
                onClick={handleLanjutPembayaran}
                disabled={!customerName || !customerEmail || !customerPhone || !selectedVariant || isSubmitting}
                className={`w-full py-4 text-base flex items-center justify-center gap-2 ${
                  !customerName || !customerEmail || !customerPhone || !selectedVariant
                    ? 'bg-gray-300 border-3 border-[#1a1a1a] rounded-xl font-bold cursor-not-allowed opacity-50'
                    : 'neu-btn-pink'
                }`}
              >
                {isSubmitting ? (
                  <><div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" /> Memproses...</>
                ) : (
                  <>Lanjut Pembayaran <ChevronRight className="w-5 h-5" /></>
                )}
              </button>

              <div className="flex items-start gap-2 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3">
                <Shield className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-muted-foreground">
                  {isDigital
                    ? 'Setelah checkout, Anda akan diarahkan ke halaman pembayaran. Link download akan tersedia setelah pembayaran dikonfirmasi admin.'
                    : 'Setelah checkout, Anda akan diarahkan ke halaman pembayaran. Kode transaksi akan digenerate otomatis.'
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
