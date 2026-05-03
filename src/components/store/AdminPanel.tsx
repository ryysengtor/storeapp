'use client'

import { useStore } from '@/lib/store'
import { useState, useEffect } from 'react'
import {
  Package,
  Tags,
  Award,
  ShoppingCart,
  Settings,
  CreditCard,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Image as ImageIcon,
  MessageCircle,
  Globe,
  LogOut,
  Upload,
  QrCode,
  Wallet,
  Building2,
  Smartphone,
  ToggleLeft,
  ToggleRight,
  Palette,
  ImagePlus,
  Sun,
  Moon,
  CheckCircle,
  Download,
  Monitor,
  Megaphone,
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

type AdminTab = 'products' | 'categories' | 'badges' | 'payment' | 'orders' | 'banners' | 'popup' | 'theme' | 'settings'

export default function AdminPanel() {
  const { setCurrentView, setAdminToken, adminToken } = useStore()
  const [activeTab, setActiveTab] = useState<AdminTab>('products')

  const handleLogout = () => {
    setAdminToken(null)
    setCurrentView('store')
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'products', label: 'Produk', icon: <Package className="w-4 h-4" /> },
    { id: 'categories', label: 'Kategori', icon: <Tags className="w-4 h-4" /> },
    { id: 'badges', label: 'Badge', icon: <Award className="w-4 h-4" /> },
    { id: 'payment', label: 'Pembayaran', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'orders', label: 'Pesanan', icon: <ShoppingCart className="w-4 h-4" /> },
    { id: 'banners', label: 'Banner', icon: <ImagePlus className="w-4 h-4" /> },
    { id: 'popup', label: 'Popup Iklan', icon: <Megaphone className="w-4 h-4" /> },
    { id: 'theme', label: 'Tema', icon: <Palette className="w-4 h-4" /> },
    { id: 'settings', label: 'Pengaturan', icon: <Settings className="w-4 h-4" /> },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-black">⚙️ Admin Panel</h2>
          <p className="text-sm font-bold text-muted-foreground">Kelola toko digital Anda</p>
        </div>
        <button onClick={handleLogout} className="neu-btn-outline px-4 py-2 text-sm flex items-center gap-2">
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 custom-scrollbar">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`shrink-0 px-4 py-2.5 text-sm flex items-center gap-2 ${
              activeTab === tab.id ? 'neu-tab-active' : 'neu-tab-inactive'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'products' && <ProductsTab />}
      {activeTab === 'categories' && <CategoriesTab />}
      {activeTab === 'badges' && <BadgesTab />}
      {activeTab === 'payment' && <PaymentMethodsTab />}
      {activeTab === 'orders' && <OrdersTab />}
      {activeTab === 'banners' && <BannersTab />}
      {activeTab === 'popup' && <PopupTab />}
      {activeTab === 'theme' && <ThemeTab />}
      {activeTab === 'settings' && <SettingsTab />}
    </div>
  )
}

// ============= PRODUCTS TAB =============
function ProductsTab() {
  const { products, fetchProducts, categories, badges, fetchCategories, fetchBadges } = useStore()
  const [activeSubTab, setActiveSubTab] = useState<'premium' | 'digital'>('premium')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '', description: '', usage: '', imageUrl: '', categoryId: '', selectedBadges: [] as string[],
    type: 'premium' as 'premium' | 'digital', downloadUrl: '',
    variants: [{ name: '', duration: 1, price: 0 }],
  })

  useEffect(() => { fetchCategories(); fetchBadges() }, [])

  const resetForm = () => {
    setFormData({ name: '', description: '', usage: '', imageUrl: '', categoryId: '', selectedBadges: [], type: 'premium', downloadUrl: '', variants: [{ name: '', duration: 1, price: 0 }] })
    setEditingId(null); setShowForm(false)
  }

  const handleEdit = (product: any) => {
    setFormData({
      name: product.name, description: product.description || '', usage: product.usage || '', imageUrl: product.imageUrl || '',
      categoryId: product.categoryId || '', selectedBadges: product.badges?.map((pb: any) => pb.badge.id) || [],
      type: product.type || 'premium', downloadUrl: product.downloadUrl || '',
      variants: product.variants?.length ? product.variants.map((v: any) => ({ name: v.name, duration: v.duration, price: v.price })) : [{ name: '', duration: 1, price: 0 }],
    })
    setEditingId(product.id); setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.name) return
    try {
      const url = editingId ? `/api/products/${editingId}` : '/api/products'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name, description: formData.description || null, usage: formData.usage || null, imageUrl: formData.imageUrl || null,
          categoryId: formData.categoryId || null, badges: formData.selectedBadges,
          type: formData.type, downloadUrl: formData.type === 'digital' ? (formData.downloadUrl || null) : null,
          variants: formData.variants.filter((v) => v.name),
        }),
      })
      if (res.ok) { await fetchProducts(); resetForm() }
    } catch (error) { console.error('Failed to save product:', error) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return
    try { await fetch(`/api/products/${id}`, { method: 'DELETE' }); await fetchProducts() } catch (error) { console.error('Failed to delete product:', error) }
  }

  const addVariant = () => setFormData({ ...formData, variants: [...formData.variants, { name: '', duration: 1, price: 0 }] })
  const removeVariant = (index: number) => setFormData({ ...formData, variants: formData.variants.filter((_, i) => i !== index) })
  const updateVariant = (index: number, field: string, value: any) => { const updated = [...formData.variants]; updated[index] = { ...updated[index], [field]: value }; setFormData({ ...formData, variants: updated }) }
  const toggleBadge = (badgeId: string) => { const selected = formData.selectedBadges.includes(badgeId) ? formData.selectedBadges.filter((id) => id !== badgeId) : [...formData.selectedBadges, badgeId]; setFormData({ ...formData, selectedBadges: selected }) }

  const filteredProducts = products.filter((p) => p.type === activeSubTab)

  const subTabs = [
    { id: 'premium' as const, label: '📱 Aplikasi Premium', icon: <Package className="w-4 h-4" /> },
    { id: 'digital' as const, label: '💾 Produk Digital', icon: <Monitor className="w-4 h-4" /> },
  ]

  return (
    <div>
      {/* Sub-tabs for product type */}
      <div className="flex gap-2 mb-5">
        {subTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`shrink-0 px-4 py-2.5 text-sm flex items-center gap-2 ${
              activeSubTab === tab.id ? 'neu-tab-active' : 'neu-tab-inactive'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <button onClick={() => { resetForm(); setFormData((prev) => ({ ...prev, type: activeSubTab })); setShowForm(true) }} className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5">
        <Plus className="w-4 h-4" /> Tambah {activeSubTab === 'premium' ? 'Aplikasi Premium' : 'Produk Digital'}
      </button>

      {showForm && (
        <div className="neu-card-static p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-lg">{editingId ? '✏️ Edit Produk' : '➕ Tambah Produk'}</h3>
            <button onClick={resetForm} className="p-1"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="text-sm font-black mb-1.5 block">Nama Produk *</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="YouTube Premium" /></div>
              <div><label className="text-sm font-black mb-1.5 block">Kategori</label><select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold"><option value="">-- Pilih Kategori --</option>{categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>))}</select></div>
            </div>

            {/* Type selector */}
            <div>
              <label className="text-sm font-black mb-1.5 block">Tipe Produk</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'premium', downloadUrl: '' })}
                  className={`p-3 border-3 rounded-xl text-center transition-all flex items-center justify-center gap-2 ${
                    formData.type === 'premium'
                      ? 'border-[#1a1a1a] bg-neu-yellow shadow-[4px_4px_0_0_#1a1a1a]'
                      : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a] opacity-60 hover:opacity-100'
                  }`}
                >
                  <Package className="w-5 h-5" />
                  <div className="text-left">
                    <p className="font-black text-sm">Aplikasi Premium</p>
                    <p className="text-[10px] font-bold text-muted-foreground">Akun/layanan premium</p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, type: 'digital' })}
                  className={`p-3 border-3 rounded-xl text-center transition-all flex items-center justify-center gap-2 ${
                    formData.type === 'digital'
                      ? 'border-[#1a1a1a] bg-neu-yellow shadow-[4px_4px_0_0_#1a1a1a]'
                      : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a] opacity-60 hover:opacity-100'
                  }`}
                >
                  <Monitor className="w-5 h-5" />
                  <div className="text-left">
                    <p className="font-black text-sm">Produk Digital</p>
                    <p className="text-[10px] font-bold text-muted-foreground">File download/link</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Download URL field - only for digital products */}
            {formData.type === 'digital' && (
              <div>
                <label className="text-sm font-black mb-1.5 flex items-center gap-2">
                  <Download className="w-4 h-4" /> Link Download File
                </label>
                <input
                  type="text"
                  value={formData.downloadUrl}
                  onChange={(e) => setFormData({ ...formData, downloadUrl: e.target.value })}
                  className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                  placeholder="https://drive.google.com/file/d/xxx atau link download lainnya"
                />
                <p className="text-[10px] font-bold text-muted-foreground mt-1">Link file download yang akan diberikan setelah transaksi disetujui</p>
              </div>
            )}

            <div><label className="text-sm font-black mb-1.5 block">Deskripsi</label><textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold min-h-[80px] resize-y" placeholder="Deskripsi lengkap produk..." /></div>
            <div><label className="text-sm font-black mb-1.5 block">Cara Penggunaan</label><textarea value={formData.usage} onChange={(e) => setFormData({ ...formData, usage: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold min-h-[60px] resize-y" placeholder="Cara penggunaan produk..." /></div>
            <div>
              <label className="text-sm font-black mb-1.5 flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Gambar Produk</label>
              <div className="flex gap-3 items-start">
                <div className="flex-1"><input type="text" value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="https://example.com/image.png" /><p className="text-[10px] font-bold text-muted-foreground mt-1">Masukkan URL gambar atau upload file</p></div>
                <label className="neu-btn px-3 py-2.5 text-xs flex items-center gap-2 cursor-pointer shrink-0"><Upload className="w-3.5 h-3.5" /> Upload<input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const uploadForm = new FormData(); uploadForm.append('file', file); try { const res = await fetch('/api/upload', { method: 'POST', body: uploadForm }); if (res.ok) { const data = await res.json(); setFormData({ ...formData, imageUrl: data.url }) } else { alert('Gagal upload gambar') } } catch (error) { console.error('Upload error:', error); alert('Gagal upload gambar') } e.target.value = '' }} /></label>
              </div>
              {formData.imageUrl && (
                <div className="mt-3 flex items-start gap-3">
                  <div className="w-20 h-20 rounded-xl border-3 border-[#1a1a1a] overflow-hidden shrink-0 bg-gray-100"><img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} /></div>
                  <div className="flex-1 min-w-0"><p className="text-xs font-bold text-muted-foreground truncate">{formData.imageUrl}</p><button onClick={() => setFormData({ ...formData, imageUrl: '' })} className="text-xs font-bold text-red-500 hover:underline mt-1">Hapus gambar</button></div>
                </div>
              )}
            </div>
            <div><label className="text-sm font-black mb-2 block">Badge Produk</label><div className="flex flex-wrap gap-2">{badges.map((badge) => (<button key={badge.id} onClick={() => toggleBadge(badge.id)} className={`neu-badge cursor-pointer transition-all ${formData.selectedBadges.includes(badge.id) ? 'opacity-100' : 'opacity-50'}`} style={{ background: badge.color, color: 'white' }}>{badge.icon} {badge.name} {formData.selectedBadges.includes(badge.id) && ' ✓'}</button>))}</div></div>

            {/* Variants - only show for premium products */}
            {formData.type === 'premium' && (
              <div>
                <div className="flex items-center justify-between mb-2"><label className="text-sm font-black">Varian Produk</label><button onClick={addVariant} className="neu-btn px-3 py-1 text-xs flex items-center gap-1"><Plus className="w-3 h-3" /> Tambah Varian</button></div>
                <div className="space-y-3">{formData.variants.map((variant, index) => (<div key={index} className="flex gap-2 items-start"><div className="flex-1"><input type="text" value={variant.name} onChange={(e) => updateVariant(index, 'name', e.target.value)} className="neu-input w-full px-3 py-2 text-sm font-semibold" placeholder="1 Bulan" /></div><div className="w-20"><input type="number" value={variant.duration} onChange={(e) => updateVariant(index, 'duration', parseInt(e.target.value) || 0)} className="neu-input w-full px-3 py-2 text-sm font-semibold" placeholder="1" /></div><div className="w-36"><input type="number" value={variant.price || ''} onChange={(e) => updateVariant(index, 'price', parseInt(e.target.value) || 0)} className="neu-input w-full px-3 py-2 text-sm font-semibold" placeholder="25000" /></div>{formData.variants.length > 1 && (<button onClick={() => removeVariant(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>)}</div>))}</div>
                <div className="flex gap-4 mt-2 text-xs font-bold text-muted-foreground"><span className="flex-1">Nama Varian</span><span className="w-20">Durasi (bln)</span><span className="w-36">Harga (Rp)</span><span className="w-8"></span></div>
              </div>
            )}

            {/* Price for digital products */}
            {formData.type === 'digital' && (
              <div>
                <label className="text-sm font-black mb-1.5 block">Harga (Rp)</label>
                <input
                  type="number"
                  value={formData.variants[0]?.price || ''}
                  onChange={(e) => {
                    const updated = [...formData.variants]
                    updated[0] = { name: 'Digital', duration: 0, price: parseInt(e.target.value) || 0 }
                    setFormData({ ...formData, variants: updated })
                  }}
                  className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                  placeholder="50000"
                />
              </div>
            )}

            <div className="flex gap-3 pt-2"><button onClick={handleSave} className="neu-btn-green px-6 py-2.5 flex items-center gap-2"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button><button onClick={resetForm} className="neu-btn-outline px-6 py-2.5">Batal</button></div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filteredProducts.length === 0 ? (
          <div className="neu-card-static p-8 text-center">
            <p className="text-4xl mb-3">{activeSubTab === 'premium' ? '📱' : '💾'}</p>
            <p className="font-black text-lg">Belum Ada {activeSubTab === 'premium' ? 'Aplikasi Premium' : 'Produk Digital'}</p>
            <p className="text-sm text-muted-foreground font-semibold mt-1">Tambahkan produk baru</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="neu-card-static p-4 flex items-center gap-4">
              <div className="w-14 h-14 rounded-xl border-3 border-[#1a1a1a] flex items-center justify-center text-2xl shrink-0 overflow-hidden" style={{ background: product.imageUrl ? 'transparent' : '#f5f0e8' }}>
                {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" /> : (product.type === 'digital' ? '💾' : '📦')}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-black truncate">{product.name}</p>
                  <span className={`neu-badge text-[10px] ${product.type === 'digital' ? 'bg-[#6CB4EE] text-white' : 'bg-neu-yellow text-[#1a1a1a]'}`}>
                    {product.type === 'digital' ? <><Download className="w-3 h-3 inline mr-0.5" /> Digital</> : <><Package className="w-3 h-3 inline mr-0.5" /> Premium</>}
                  </span>
                  {product.badges?.map((pb: any) => (<span key={pb.badge.id} className="neu-badge text-white text-[10px]" style={{ background: pb.badge.color }}>{pb.badge.icon} {pb.badge.name}</span>))}
                </div>
                <p className="text-xs text-muted-foreground font-semibold">{product.category?.name || 'Tanpa kategori'} • {product.variants?.length || 0} varian</p>
                {product.type === 'digital' && product.downloadUrl && (
                  <p className="text-xs text-muted-foreground font-semibold truncate mt-0.5">
                    <Download className="w-3 h-3 inline mr-1" />
                    {product.downloadUrl.length > 50 ? product.downloadUrl.substring(0, 50) + '...' : product.downloadUrl}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button onClick={() => handleEdit(product)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ============= ORDERS TAB =============
function OrdersTab() {
  const { orders, fetchOrders, products } = useStore()
  useEffect(() => { fetchOrders() }, [])

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
      await fetchOrders()
    } catch (error) {
      console.error('Failed to update order:', error)
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <span className="neu-badge bg-neu-yellow text-[#1a1a1a]">⏳ Pending</span>
      case 'paid':
        return <span className="neu-badge bg-[#6CB4EE] text-white">💰 Dibayar</span>
      case 'processing':
        return <span className="neu-badge bg-neu-orange text-[#1a1a1a]">🔄 Diproses</span>
      case 'success':
        return <span className="neu-badge bg-neu-green text-[#1a1a1a]">✅ Sukses</span>
      case 'cancelled':
        return <span className="neu-badge bg-neu-red text-white">❌ Dibatalkan</span>
      default:
        return <span className="neu-badge bg-gray-200">{status}</span>
    }
  }

  const getProductType = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    return product?.type || 'premium'
  }

  const getProductDownloadUrl = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    return product?.downloadUrl || null
  }

  return (
    <div>
      <div className="space-y-3">
        {orders.length === 0 ? (
          <div className="neu-card-static p-8 text-center"><p className="text-4xl mb-3">📭</p><p className="font-black text-lg">Belum Ada Pesanan</p></div>
        ) : (
          orders.map((order) => {
            const productType = getProductType(order.productId)
            const downloadUrl = getProductDownloadUrl(order.productId)

            return (
              <div key={order.id} className="neu-card-static p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {/* Transaction code and status */}
                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <span className="neu-badge bg-neu-cream font-mono">{order.transactionCode}</span>
                      {getStatusBadge(order.status)}
                      <span className={`neu-badge text-[10px] ${productType === 'digital' ? 'bg-[#6CB4EE] text-white' : 'bg-neu-yellow text-[#1a1a1a]'}`}>
                        {productType === 'digital' ? <><Download className="w-3 h-3 inline mr-0.5" /> Digital</> : <><Package className="w-3 h-3 inline mr-0.5" /> Premium</>}
                      </span>
                    </div>

                    {/* Order details */}
                    <div className="space-y-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="font-bold shrink-0">📦</span>
                        <span className="truncate">{order.product?.name || 'Produk tidak ditemukan'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold shrink-0">🏷️</span>
                        <span>{order.variant?.name || '-'} • {order.variant ? formatPrice(order.variant.price) : '-'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold shrink-0">👤</span>
                        <span>{order.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold shrink-0">📱</span>
                        <span>{order.customerPhone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold shrink-0">💳</span>
                        <span>{order.paymentMethod}</span>
                      </div>
                    </div>

                    {/* Download link active indicator for digital products */}
                    {productType === 'digital' && order.status === 'success' && (
                      <div className="mt-3 p-2.5 bg-neu-green/20 border-2 border-neu-green rounded-lg">
                        <p className="text-sm font-black text-neu-green flex items-center gap-2">
                          ✅ Link download aktif
                        </p>
                        {downloadUrl && (
                          <p className="text-xs font-semibold text-muted-foreground truncate mt-1">
                            <Download className="w-3 h-3 inline mr-1" />{downloadUrl}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Status action buttons */}
                  <div className="flex flex-col gap-2 shrink-0">
                    {order.status === 'pending' && (
                      <>
                        <button onClick={() => handleUpdateStatus(order.id, 'processing')} className="neu-btn px-3 py-2 text-xs flex items-center gap-1.5 whitespace-nowrap">
                          🔄 Proses
                        </button>
                        <button onClick={() => handleUpdateStatus(order.id, 'cancelled')} className="neu-btn-pink px-3 py-2 text-xs flex items-center gap-1.5 whitespace-nowrap">
                          ❌ Batal
                        </button>
                      </>
                    )}
                    {order.status === 'processing' && (
                      <>
                        <button onClick={() => handleUpdateStatus(order.id, 'success')} className="neu-btn-green px-3 py-2 text-xs flex items-center gap-1.5 whitespace-nowrap">
                          ✅ Sukses
                        </button>
                        <button onClick={() => handleUpdateStatus(order.id, 'cancelled')} className="neu-btn-pink px-3 py-2 text-xs flex items-center gap-1.5 whitespace-nowrap">
                          ❌ Batal
                        </button>
                      </>
                    )}
                    {order.status === 'success' && (
                      <div className="neu-badge bg-neu-green text-[#1a1a1a] px-3 py-2 text-xs flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5" /> Sukses
                      </div>
                    )}
                    {order.status === 'cancelled' && (
                      <div className="neu-badge bg-neu-red text-white px-3 py-2 text-xs flex items-center gap-1.5">
                        ❌ Dibatalkan
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

// ============= THEME TAB =============
function ThemeTab() {
  const { settings, fetchSettings } = useStore()
  const [formData, setFormData] = useState({
    themeMode: 'light',
    themePrimaryColor: '#FFE156',
    themeBackgroundColor: '#FFF8E7',
    themeAccentColor: '#FF6B9D',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setFormData({
      themeMode: settings.themeMode || 'light',
      themePrimaryColor: settings.themePrimaryColor || '#FFE156',
      themeBackgroundColor: settings.themeBackgroundColor || '#FFF8E7',
      themeAccentColor: settings.themeAccentColor || '#FF6B9D',
    })
  }, [settings])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (res.ok) {
        await fetchSettings()
        setSaved(true)
        setTimeout(() => setSaved(false), 2000)
      }
    } catch (error) {
      console.error('Failed to save theme:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const previewStyle = {
    background: formData.themeMode === 'dark' ? '#1a1a2e' : formData.themeBackgroundColor,
    color: formData.themeMode === 'dark' ? '#e0e0e0' : '#1a1a1a',
    border: `3px solid ${formData.themeMode === 'dark' ? '#3a3a4e' : '#1a1a1a'}`,
  }

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="neu-card-static p-5">
        <h3 className="font-black text-lg mb-4">🌗 Mode Tampilan</h3>
        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setFormData({ ...formData, themeMode: 'light' })}
            className={`p-4 border-3 rounded-xl text-center transition-all ${
              formData.themeMode === 'light'
                ? 'border-[#1a1a1a] bg-neu-yellow shadow-[4px_4px_0_0_#1a1a1a]'
                : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a] opacity-60 hover:opacity-100'
            }`}
          >
            <Sun className="w-8 h-8 mx-auto mb-2" />
            <p className="font-black">Mode Siang</p>
            <p className="text-xs font-bold text-muted-foreground mt-1">Tampilan terang</p>
          </button>
          <button
            onClick={() => setFormData({ ...formData, themeMode: 'dark' })}
            className={`p-4 border-3 rounded-xl text-center transition-all ${
              formData.themeMode === 'dark'
                ? 'border-[#1a1a1a] bg-neu-yellow shadow-[4px_4px_0_0_#1a1a1a]'
                : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a] opacity-60 hover:opacity-100'
            }`}
          >
            <Moon className="w-8 h-8 mx-auto mb-2" />
            <p className="font-black">Mode Malam</p>
            <p className="text-xs font-bold text-muted-foreground mt-1">Tampilan gelap</p>
          </button>
        </div>
      </div>

      {/* Color Settings */}
      <div className="neu-card-static p-5">
        <h3 className="font-black text-lg mb-4">🎨 Kustomisasi Warna</h3>
        <div className="space-y-5">
          <div>
            <label className="text-sm font-black mb-2 flex items-center gap-2">
              <div className="w-4 h-4 rounded-full border-2 border-[#1a1a1a]" style={{ background: formData.themePrimaryColor }} />
              Warna Utama (Primary)
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={formData.themePrimaryColor}
                onChange={(e) => setFormData({ ...formData, themePrimaryColor: e.target.value })}
                className="w-12 h-12 border-3 border-[#1a1a1a] rounded-lg cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={formData.themePrimaryColor}
                onChange={(e) => setFormData({ ...formData, themePrimaryColor: e.target.value })}
                className="neu-input flex-1 px-4 py-2.5 text-sm font-semibold font-mono"
              />
              <div className="flex gap-1 shrink-0">
                {['#FFE156', '#FF6B9D', '#7CFF7C', '#6CB4EE', '#FFB347', '#C89EFF'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setFormData({ ...formData, themePrimaryColor: c })}
                    className="w-8 h-8 rounded-lg border-2 border-[#1a1a1a] hover:scale-110 transition-transform"
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-semibold mt-1">Digunakan untuk tombol utama, tab aktif, dan marquee</p>
          </div>

          <div>
            <label className="text-sm font-black mb-2 flex items-center gap-2">
              <div className="w-4 h-4 rounded-full border-2 border-[#1a1a1a]" style={{ background: formData.themeBackgroundColor }} />
              Warna Background
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={formData.themeBackgroundColor}
                onChange={(e) => setFormData({ ...formData, themeBackgroundColor: e.target.value })}
                className="w-12 h-12 border-3 border-[#1a1a1a] rounded-lg cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={formData.themeBackgroundColor}
                onChange={(e) => setFormData({ ...formData, themeBackgroundColor: e.target.value })}
                className="neu-input flex-1 px-4 py-2.5 text-sm font-semibold font-mono"
              />
              <div className="flex gap-1 shrink-0">
                {['#FFF8E7', '#FEF9EF', '#F0F4F8', '#E8F5E9', '#FDE2E4', '#EDE7F6'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setFormData({ ...formData, themeBackgroundColor: c })}
                    className="w-8 h-8 rounded-lg border-2 border-[#1a1a1a] hover:scale-110 transition-transform"
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-semibold mt-1">Warna latar belakang website</p>
          </div>

          <div>
            <label className="text-sm font-black mb-2 flex items-center gap-2">
              <div className="w-4 h-4 rounded-full border-2 border-[#1a1a1a]" style={{ background: formData.themeAccentColor }} />
              Warna Aksen
            </label>
            <div className="flex gap-3 items-center">
              <input
                type="color"
                value={formData.themeAccentColor}
                onChange={(e) => setFormData({ ...formData, themeAccentColor: e.target.value })}
                className="w-12 h-12 border-3 border-[#1a1a1a] rounded-lg cursor-pointer shrink-0"
              />
              <input
                type="text"
                value={formData.themeAccentColor}
                onChange={(e) => setFormData({ ...formData, themeAccentColor: e.target.value })}
                className="neu-input flex-1 px-4 py-2.5 text-sm font-semibold font-mono"
              />
              <div className="flex gap-1 shrink-0">
                {['#FF6B9D', '#FF6B6B', '#6CB4EE', '#7CFF7C', '#FFB347', '#C89EFF'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setFormData({ ...formData, themeAccentColor: c })}
                    className="w-8 h-8 rounded-lg border-2 border-[#1a1a1a] hover:scale-110 transition-transform"
                    style={{ background: c }}
                  />
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground font-semibold mt-1">Digunakan untuk tombol checkout dan elemen aksen</p>
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div className="neu-card-static p-5">
        <h3 className="font-black text-lg mb-4">👁️ Preview Langsung</h3>
        <div className="rounded-xl p-4 transition-all duration-300" style={previewStyle}>
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-lg border-2 flex items-center justify-center font-black text-xs"
              style={{
                background: formData.themePrimaryColor,
                borderColor: formData.themeMode === 'dark' ? '#3a3a4e' : '#1a1a1a',
                color: formData.themeMode === 'dark' ? '#1a1a1a' : '#1a1a1a',
              }}
            >
              DS
            </div>
            <div>
              <p className="font-black text-sm">{settings.siteName || 'Digital Store'}</p>
              <p className="text-xs opacity-60">Premium App Store</p>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            <div
              className="px-3 py-1.5 rounded-lg text-xs font-bold border-2"
              style={{
                background: formData.themePrimaryColor,
                borderColor: formData.themeMode === 'dark' ? '#3a3a4e' : '#1a1a1a',
                color: formData.themeMode === 'dark' ? '#1a1a1a' : '#1a1a1a',
              }}
            >
              Tombol Utama
            </div>
            <div
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-white border-2"
              style={{
                background: formData.themeAccentColor,
                borderColor: formData.themeMode === 'dark' ? '#3a3a4e' : '#1a1a1a',
              }}
            >
              Checkout
            </div>
          </div>
          <div
            className="rounded-lg p-3 text-xs font-semibold"
            style={{
              background: formData.themeMode === 'dark' ? '#2a2a3e' : '#ffffff',
              border: `2px solid ${formData.themeMode === 'dark' ? '#3a3a4e' : '#1a1a1a'}`,
            }}
          >
            Contoh kartu produk
          </div>
        </div>
      </div>

      {/* Save button */}
      <button
        onClick={handleSave}
        disabled={isSaving}
        className={`px-8 py-3 text-base flex items-center gap-2 ${saved ? 'neu-btn-green' : 'neu-btn'}`}
      >
        {saved ? (
          <><CheckCircle className="w-5 h-5" /> Tema Tersimpan!</>
        ) : isSaving ? (
          <><div className="w-5 h-5 border-3 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" /> Menyimpan...</>
        ) : (
          <><Save className="w-5 h-5" /> Simpan Tema</>
        )}
      </button>
    </div>
  )
}

// ============= BANNERS TAB =============
function BannersTab() {
  const { banners, fetchBanners } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    imageUrl: '',
    title: '',
    link: '',
    order: 0,
    enabled: true,
  })

  useEffect(() => {
    fetchBanners()
  }, [])

  const resetForm = () => {
    setFormData({ imageUrl: '', title: '', link: '', order: 0, enabled: true })
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (banner: any) => {
    setFormData({
      imageUrl: banner.imageUrl,
      title: banner.title || '',
      link: banner.link || '',
      order: banner.order,
      enabled: banner.enabled,
    })
    setEditingId(banner.id)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.imageUrl) return
    try {
      const url = editingId ? `/api/banners/${editingId}` : '/api/banners'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageUrl: formData.imageUrl,
          title: formData.title || null,
          link: formData.link || null,
          order: formData.order,
          enabled: formData.enabled,
        }),
      })
      if (res.ok) {
        await fetchBanners()
        resetForm()
      }
    } catch (error) {
      console.error('Failed to save banner:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus banner ini?')) return
    try {
      await fetch(`/api/banners/${id}`, { method: 'DELETE' })
      await fetchBanners()
    } catch (error) {
      console.error('Failed to delete banner:', error)
    }
  }

  const toggleEnabled = async (banner: any) => {
    try {
      await fetch(`/api/banners/${banner.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !banner.enabled }),
      })
      await fetchBanners()
    } catch (error) {
      console.error('Failed to toggle banner:', error)
    }
  }

  return (
    <div>
      <button
        onClick={() => { resetForm(); setShowForm(true) }}
        className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5"
      >
        <Plus className="w-4 h-4" /> Tambah Banner
      </button>

      {showForm && (
        <div className="neu-card-static p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-lg">{editingId ? '✏️ Edit Banner' : '➕ Tambah Banner'}</h3>
            <button onClick={resetForm}><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-black mb-1.5 flex items-center gap-2">
                <ImageIcon className="w-4 h-4" /> Gambar Banner *
              </label>
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input
                    type="text"
                    value={formData.imageUrl}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                    placeholder="https://example.com/banner.png"
                  />
                  <p className="text-[10px] font-bold text-muted-foreground mt-1">Masukkan URL gambar atau upload file</p>
                </div>
                <label className="neu-btn px-3 py-2.5 text-xs flex items-center gap-2 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const uploadForm = new FormData()
                      uploadForm.append('file', file)
                      try {
                        const res = await fetch('/api/upload', { method: 'POST', body: uploadForm })
                        if (res.ok) {
                          const data = await res.json()
                          setFormData({ ...formData, imageUrl: data.url })
                        } else {
                          alert('Gagal upload gambar')
                        }
                      } catch (error) {
                        console.error('Upload error:', error)
                        alert('Gagal upload gambar')
                      }
                      e.target.value = ''
                    }}
                  />
                </label>
              </div>
              {formData.imageUrl && (
                <div className="mt-3">
                  <img
                    src={formData.imageUrl}
                    alt="Preview"
                    className="w-full max-h-32 object-cover rounded-xl border-3 border-[#1a1a1a]"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                  <button
                    onClick={() => setFormData({ ...formData, imageUrl: '' })}
                    className="text-xs font-bold text-red-500 hover:underline mt-1"
                  >
                    Hapus gambar
                  </button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-black mb-1.5 block">Judul Banner (opsional)</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                  placeholder="PROMO BESAR TAHUN INI!"
                />
              </div>
              <div>
                <label className="text-sm font-black mb-1.5 block">Link (opsional)</label>
                <input
                  type="text"
                  value={formData.link}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                  placeholder="https://example.com"
                />
              </div>
            </div>
            <div className="w-32">
              <label className="text-sm font-black mb-1.5 block">Urutan</label>
              <input
                type="number"
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
                className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                min={0}
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="neu-btn-green px-6 py-2.5 flex items-center gap-2">
                <Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}
              </button>
              <button onClick={resetForm} className="neu-btn-outline px-6 py-2.5">Batal</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {banners.length === 0 ? (
          <div className="neu-card-static p-8 text-center">
            <p className="text-4xl mb-3">🖼️</p>
            <p className="font-black text-lg">Belum Ada Banner</p>
            <p className="text-sm text-muted-foreground font-semibold mt-1">Tambahkan banner untuk ditampilkan di halaman utama</p>
          </div>
        ) : (
          banners.map((banner) => (
            <div key={banner.id} className="neu-card-static p-4">
              <div className="flex items-start gap-4">
                <div className="w-24 h-14 rounded-lg border-3 border-[#1a1a1a] overflow-hidden shrink-0">
                  <img src={banner.imageUrl} alt={banner.title || 'Banner'} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-black truncate">{banner.title || 'Tanpa judul'}</p>
                    {!banner.enabled && <span className="neu-badge bg-gray-200 text-gray-500">Nonaktif</span>}
                  </div>
                  <p className="text-xs text-muted-foreground font-semibold truncate mt-0.5">{banner.imageUrl}</p>
                  {banner.link && <p className="text-xs text-muted-foreground font-semibold truncate">🔗 {banner.link}</p>}
                  <p className="text-xs text-muted-foreground font-semibold mt-0.5">Urutan: {banner.order}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => toggleEnabled(banner)}
                    className="cursor-pointer"
                    title={banner.enabled ? 'Nonaktifkan' : 'Aktifkan'}
                  >
                    {banner.enabled ? (
                      <ToggleRight className="w-8 h-8 text-neu-green" />
                    ) : (
                      <ToggleLeft className="w-8 h-8 text-gray-400" />
                    )}
                  </button>
                  <button onClick={() => handleEdit(banner)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(banner.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ============= PAYMENT METHODS TAB =============
function PaymentMethodsTab() {
  const { paymentMethods, fetchPaymentMethods } = useStore()
  const [activeSection, setActiveSection] = useState<'qris' | 'ewallet' | 'bank'>('qris')
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    type: 'ewallet' as 'qris' | 'ewallet' | 'bank',
    name: '',
    icon: '',
    accountNo: '',
    accountName: '',
    imageUrl: '',
    color: '#6CB4EE',
    enabled: true,
  })

  useEffect(() => {
    fetchPaymentMethods()
  }, [])

  const resetForm = () => {
    setFormData({
      type: activeSection,
      name: '',
      icon: '',
      accountNo: '',
      accountName: '',
      imageUrl: '',
      color: '#6CB4EE',
      enabled: true,
    })
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (method: any) => {
    setFormData({
      type: method.type,
      name: method.name,
      icon: method.icon || '',
      accountNo: method.accountNo || '',
      accountName: method.accountName || '',
      imageUrl: method.imageUrl || '',
      color: method.color || '#6CB4EE',
      enabled: method.enabled,
    })
    setEditingId(method.id)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.name) return
    try {
      const url = editingId ? `/api/payment-methods/${editingId}` : '/api/payment-methods'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: formData.type,
          name: formData.name,
          icon: formData.icon || null,
          accountNo: formData.accountNo || null,
          accountName: formData.accountName || null,
          imageUrl: formData.imageUrl || null,
          color: formData.color || null,
          enabled: formData.enabled,
        }),
      })
      if (res.ok) {
        await fetchPaymentMethods()
        resetForm()
      }
    } catch (error) {
      console.error('Failed to save payment method:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus metode pembayaran ini?')) return
    try {
      await fetch(`/api/payment-methods/${id}`, { method: 'DELETE' })
      await fetchPaymentMethods()
    } catch (error) {
      console.error('Failed to delete payment method:', error)
    }
  }

  const toggleEnabled = async (method: any) => {
    try {
      await fetch(`/api/payment-methods/${method.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !method.enabled }),
      })
      await fetchPaymentMethods()
    } catch (error) {
      console.error('Failed to toggle payment method:', error)
    }
  }

  const filteredMethods = paymentMethods.filter((m) => m.type === activeSection)
  const qrisMethod = paymentMethods.find((m) => m.type === 'qris')

  const sectionTabs = [
    { id: 'qris' as const, label: 'QRIS', icon: <QrCode className="w-4 h-4" /> },
    { id: 'ewallet' as const, label: 'E-Wallet', icon: <Smartphone className="w-4 h-4" /> },
    { id: 'bank' as const, label: 'Bank Transfer', icon: <Building2 className="w-4 h-4" /> },
  ]

  return (
    <div>
      <div className="flex gap-2 mb-6">
        {sectionTabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveSection(tab.id); resetForm() }}
            className={`shrink-0 px-4 py-2.5 text-sm flex items-center gap-2 ${
              activeSection === tab.id ? 'neu-tab-active' : 'neu-tab-inactive'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {activeSection === 'qris' && (
        <div className="neu-card-static p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-neu-green border-3 border-[#1a1a1a] rounded-xl flex items-center justify-center shadow-[3px_3px_0_0_#1a1a1a]">
                <QrCode className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-black text-lg">Pembayaran QRIS</h3>
                <p className="text-xs font-bold text-muted-foreground">Scan QR untuk pembayaran</p>
              </div>
            </div>
            {qrisMethod && (
              <button onClick={() => toggleEnabled(qrisMethod)} className="flex items-center gap-2">
                {qrisMethod.enabled ? (
                  <div className="neu-badge bg-neu-green text-[#1a1a1a] cursor-pointer">✅ Aktif</div>
                ) : (
                  <div className="neu-badge bg-gray-200 text-gray-500 cursor-pointer">⬜ Nonaktif</div>
                )}
              </button>
            )}
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-black mb-1.5 flex items-center gap-2">
                <Upload className="w-4 h-4" /> URL Gambar QRIS
              </label>
              <input
                type="text"
                value={qrisMethod?.imageUrl || ''}
                onChange={async (e) => {
                  if (qrisMethod) {
                    await fetch(`/api/payment-methods/${qrisMethod.id}`, {
                      method: 'PUT',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ imageUrl: e.target.value }),
                    })
                    await fetchPaymentMethods()
                  }
                }}
                className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                placeholder="https://example.com/qris.png"
              />
            </div>
            {qrisMethod?.imageUrl && (
              <div className="text-center">
                <img src={qrisMethod.imageUrl} alt="QRIS" className="w-48 mx-auto border-3 border-[#1a1a1a] rounded-xl" />
              </div>
            )}
            {!qrisMethod?.imageUrl && (
              <div className="bg-neu-cream border-3 border-dashed border-[#1a1a1a] rounded-xl p-8 text-center">
                <QrCode className="w-10 h-10 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm font-bold text-muted-foreground">Belum ada gambar QRIS</p>
                <p className="text-xs text-muted-foreground font-semibold">Masukkan URL gambar QRIS di atas</p>
              </div>
            )}
          </div>
        </div>
      )}

      {(activeSection === 'ewallet' || activeSection === 'bank') && (
        <div>
          <button
            onClick={() => { resetForm(); setFormData({ ...formData, type: activeSection }); setShowForm(true) }}
            className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5"
          >
            <Plus className="w-4 h-4" />
            Tambah {activeSection === 'ewallet' ? 'E-Wallet' : 'Bank'}
          </button>
          {showForm && (
            <div className="neu-card-static p-5 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-black">
                  {editingId ? '✏️ Edit' : '➕ Tambah'} {activeSection === 'ewallet' ? 'E-Wallet' : 'Bank'}
                </h3>
                <button onClick={resetForm}><X className="w-5 h-5" /></button>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-black mb-1.5 block">Nama *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                      placeholder={activeSection === 'ewallet' ? 'DANA' : 'BCA'}
                    />
                  </div>
                  <div className="flex gap-3">
                    <div className="w-16">
                      <label className="text-sm font-black mb-1.5 block">Icon</label>
                      <input type="text" value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })} className="neu-input w-full px-3 py-2.5 text-sm font-semibold text-center" placeholder="💙" />
                    </div>
                    <div className="flex-1">
                      <label className="text-sm font-black mb-1.5 block">Warna</label>
                      <input type="color" value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} className="w-full h-[38px] border-3 border-[#1a1a1a] rounded-lg cursor-pointer" />
                    </div>
                  </div>
                </div>
                {activeSection === 'ewallet' && (
                  <div>
                    <label className="text-sm font-black mb-1.5 block">Nomor E-Wallet</label>
                    <input type="text" value={formData.accountNo} onChange={(e) => setFormData({ ...formData, accountNo: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="08xxxxxxxxxx" />
                  </div>
                )}
                {activeSection === 'bank' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-black mb-1.5 block">Nomor Rekening</label>
                      <input type="text" value={formData.accountNo} onChange={(e) => setFormData({ ...formData, accountNo: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="1234567890" />
                    </div>
                    <div>
                      <label className="text-sm font-black mb-1.5 block">Nama Pemilik Rekening</label>
                      <input type="text" value={formData.accountName} onChange={(e) => setFormData({ ...formData, accountName: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="John Doe" />
                    </div>
                  </div>
                )}
                <div className="flex gap-3 pt-2">
                  <button onClick={handleSave} className="neu-btn-green px-5 py-2.5 text-sm flex items-center gap-2">
                    <Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}
                  </button>
                  <button onClick={resetForm} className="neu-btn-outline px-5 py-2.5 text-sm">Batal</button>
                </div>
              </div>
            </div>
          )}
          <div className="space-y-3">
            {filteredMethods.length === 0 ? (
              <div className="neu-card-static p-8 text-center">
                <p className="text-4xl mb-3">{activeSection === 'ewallet' ? '📱' : '🏦'}</p>
                <p className="font-black text-lg">Belum Ada {activeSection === 'ewallet' ? 'E-Wallet' : 'Bank'}</p>
                <p className="text-sm text-muted-foreground font-semibold mt-1">Tambahkan metode pembayaran baru</p>
              </div>
            ) : (
              filteredMethods.map((method) => (
                <div key={method.id} className="neu-card-static p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 border-3 border-[#1a1a1a] rounded-lg flex items-center justify-center text-lg shrink-0" style={{ background: method.color || '#f5f0e8' }}>
                        {method.icon || (method.type === 'ewallet' ? '📱' : '🏦')}
                      </div>
                      <div>
                        <p className="font-black">{method.name}</p>
                        {method.type === 'ewallet' && method.accountNo && <p className="text-xs font-bold text-muted-foreground">{method.accountNo}</p>}
                        {method.type === 'bank' && <p className="text-xs font-bold text-muted-foreground">{method.accountNo}{method.accountName ? ` a/n ${method.accountName}` : ''}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button onClick={() => toggleEnabled(method)} className="cursor-pointer" title={method.enabled ? 'Nonaktifkan' : 'Aktifkan'}>
                        {method.enabled ? <ToggleRight className="w-8 h-8 text-neu-green" /> : <ToggleLeft className="w-8 h-8 text-gray-400" />}
                      </button>
                      <button onClick={() => handleEdit(method)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => handleDelete(method.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// ============= CATEGORIES TAB =============
function CategoriesTab() {
  const { categories, fetchCategories } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  const resetForm = () => { setName(''); setIcon(''); setEditingId(null); setShowForm(false) }
  const handleEdit = (cat: any) => { setName(cat.name); setIcon(cat.icon || ''); setEditingId(cat.id); setShowForm(true) }
  const handleSave = async () => { if (!name) return; try { const url = editingId ? `/api/categories/${editingId}` : '/api/categories'; const res = await fetch(url, { method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, icon: icon || null }) }); if (res.ok) { await fetchCategories(); resetForm() } } catch (error) { console.error('Failed to save category:', error) } }
  const handleDelete = async (id: string) => { if (!confirm('Yakin ingin menghapus kategori ini?')) return; try { await fetch(`/api/categories/${id}`, { method: 'DELETE' }); await fetchCategories() } catch (error) { console.error('Failed to delete category:', error) } }
  return (
    <div>
      <button onClick={() => { resetForm(); setShowForm(true) }} className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5"><Plus className="w-4 h-4" /> Tambah Kategori</button>
      {showForm && (<div className="neu-card-static p-5 mb-6"><div className="flex items-center justify-between mb-4"><h3 className="font-black">{editingId ? '✏️ Edit Kategori' : '➕ Tambah Kategori'}</h3><button onClick={resetForm}><X className="w-5 h-5" /></button></div><div className="flex gap-3 items-end"><div className="w-16"><label className="text-sm font-black mb-1.5 block">Icon</label><input type="text" value={icon} onChange={(e) => setIcon(e.target.value)} className="neu-input w-full px-3 py-2.5 text-sm font-semibold text-center" placeholder="📺" /></div><div className="flex-1"><label className="text-sm font-black mb-1.5 block">Nama *</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="Streaming" /></div><button onClick={handleSave} className="neu-btn-green px-4 py-2.5 text-sm flex items-center gap-2"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button><button onClick={resetForm} className="neu-btn-outline px-4 py-2.5 text-sm">Batal</button></div></div>)}
      <div className="space-y-3">{categories.map((cat) => (<div key={cat.id} className="neu-card-static p-4 flex items-center justify-between"><div className="flex items-center gap-3"><span className="text-2xl">{cat.icon || '📁'}</span><span className="font-black">{cat.name}</span></div><div className="flex gap-2"><button onClick={() => handleEdit(cat)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button><button onClick={() => handleDelete(cat.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button></div></div>))}</div>
    </div>
  )
}

// ============= BADGES TAB =============
function BadgesTab() {
  const { badges, fetchBadges } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('')
  const [color, setColor] = useState('#FF6B6B')
  const resetForm = () => { setName(''); setIcon(''); setColor('#FF6B6B'); setEditingId(null); setShowForm(false) }
  const handleEdit = (badge: any) => { setName(badge.name); setIcon(badge.icon || ''); setColor(badge.color); setEditingId(badge.id); setShowForm(true) }
  const handleSave = async () => { if (!name) return; try { const url = editingId ? `/api/badges/${editingId}` : '/api/badges'; const res = await fetch(url, { method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, icon: icon || null, color }) }); if (res.ok) { await fetchBadges(); resetForm() } } catch (error) { console.error('Failed to save badge:', error) } }
  const handleDelete = async (id: string) => { if (!confirm('Yakin ingin menghapus badge ini?')) return; try { await fetch(`/api/badges/${id}`, { method: 'DELETE' }); await fetchBadges() } catch (error) { console.error('Failed to delete badge:', error) } }
  return (
    <div>
      <button onClick={() => { resetForm(); setShowForm(true) }} className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5"><Plus className="w-4 h-4" /> Tambah Badge</button>
      {showForm && (<div className="neu-card-static p-5 mb-6"><div className="flex items-center justify-between mb-4"><h3 className="font-black">{editingId ? '✏️ Edit Badge' : '➕ Tambah Badge'}</h3><button onClick={resetForm}><X className="w-5 h-5" /></button></div><div className="flex gap-3 items-end flex-wrap"><div className="w-16"><label className="text-sm font-black mb-1.5 block">Icon</label><input type="text" value={icon} onChange={(e) => setIcon(e.target.value)} className="neu-input w-full px-3 py-2.5 text-sm font-semibold text-center" placeholder="🔥" /></div><div className="flex-1 min-w-[150px]"><label className="text-sm font-black mb-1.5 block">Nama *</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="Populer" /></div><div className="w-32"><label className="text-sm font-black mb-1.5 block">Warna</label><div className="flex gap-2 items-center"><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-10 h-10 border-3 border-[#1a1a1a] rounded-lg cursor-pointer" /><span className="text-xs font-bold">{color}</span></div></div><div className="flex gap-2"><button onClick={handleSave} className="neu-btn-green px-4 py-2.5 text-sm flex items-center gap-2"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button><button onClick={resetForm} className="neu-btn-outline px-4 py-2.5 text-sm">Batal</button></div></div></div>)}
      <div className="space-y-3">{badges.map((badge) => (<div key={badge.id} className="neu-card-static p-4 flex items-center justify-between"><span className="neu-badge text-white text-sm px-3 py-1" style={{ background: badge.color }}>{badge.icon} {badge.name}</span><div className="flex gap-2"><button onClick={() => handleEdit(badge)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button><button onClick={() => handleDelete(badge.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button></div></div>))}</div>
    </div>
  )
}

// ============= SETTINGS TAB =============
function SettingsTab() {
  const { settings, fetchSettings } = useStore()
  const [formData, setFormData] = useState({
    siteName: '', whatsappNumber: '', socialInstagram: '', socialTwitter: '', socialFacebook: '', bannerUrl: '', logoUrl: '', qrisImageUrl: '',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setFormData({ siteName: settings.siteName || '', whatsappNumber: settings.whatsappNumber || '', socialInstagram: settings.socialInstagram || '', socialTwitter: settings.socialTwitter || '', socialFacebook: settings.socialFacebook || '', bannerUrl: settings.bannerUrl || '', logoUrl: settings.logoUrl || '', qrisImageUrl: settings.qrisImageUrl || '' })
  }, [settings])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
      if (res.ok) { await fetchSettings(); setSaved(true); setTimeout(() => setSaved(false), 2000) }
    } catch (error) { console.error('Failed to save settings:', error) } finally { setIsSaving(false) }
  }

  const handleSeed = async () => {
    if (!confirm('Ini akan menghapus semua data dan mengganti dengan data contoh. Lanjutkan?')) return
    try { await fetch('/api/seed', { method: 'POST' }); await fetchSettings(); window.location.reload() } catch (error) { console.error('Failed to seed:', error) }
  }

  return (
    <div className="space-y-6">
      <div className="neu-card-static p-5">
        <h3 className="font-black text-lg mb-4">🏪 Informasi Toko</h3>
        <div className="space-y-4">
          <div><label className="text-sm font-black mb-1.5 block">Nama Website</label><input type="text" value={formData.siteName} onChange={(e) => setFormData({ ...formData, siteName: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="Digital Store" /></div>
          <div><label className="text-sm font-black mb-1.5 flex items-center gap-2"><MessageCircle className="w-4 h-4" /> Nomor WhatsApp Admin</label><input type="text" value={formData.whatsappNumber} onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="6281234567890" /><p className="text-xs text-muted-foreground font-semibold mt-1">Format: 628xxxxxxxxxx (tanpa + atau spasi)</p></div>
        </div>
      </div>
      <div className="neu-card-static p-5">
        <h3 className="font-black text-lg mb-4">🖼️ Gambar & Media</h3>
        <div className="space-y-4">
          <div><label className="text-sm font-black mb-1.5 flex items-center gap-2"><ImageIcon className="w-4 h-4" /> URL Logo</label><input type="text" value={formData.logoUrl} onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="https://example.com/logo.png" />{formData.logoUrl && (<img src={formData.logoUrl} alt="Logo preview" className="w-16 h-16 mt-2 border-3 border-[#1a1a1a] rounded-xl object-contain" />)}</div>
          <div><label className="text-sm font-black mb-1.5 flex items-center gap-2"><ImageIcon className="w-4 h-4" /> URL Banner (Lama)</label><input type="text" value={formData.bannerUrl} onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="https://example.com/banner.png" /><p className="text-xs text-muted-foreground font-semibold mt-1">Gunakan tab Banner untuk mengatur slider banner baru</p></div>
        </div>
      </div>
      <div className="neu-card-static p-5">
        <h3 className="font-black text-lg mb-4">🌐 Sosial Media</h3>
        <div className="space-y-4">
          <div><label className="text-sm font-black mb-1.5 block">Instagram</label><input type="text" value={formData.socialInstagram} onChange={(e) => setFormData({ ...formData, socialInstagram: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="@username" /></div>
          <div><label className="text-sm font-black mb-1.5 block">Twitter</label><input type="text" value={formData.socialTwitter} onChange={(e) => setFormData({ ...formData, socialTwitter: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="@username" /></div>
          <div><label className="text-sm font-black mb-1.5 block">Facebook</label><input type="text" value={formData.socialFacebook} onChange={(e) => setFormData({ ...formData, socialFacebook: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="username" /></div>
        </div>
      </div>
      <div className="flex gap-3 flex-wrap">
        <button onClick={handleSave} disabled={isSaving} className={`px-6 py-3 flex items-center gap-2 ${saved ? 'neu-btn-green' : 'neu-btn'}`}>
          {saved ? (<><CheckCircle className="w-5 h-5" /> Tersimpan!</>) : isSaving ? (<><div className="w-5 h-5 border-3 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" /> Menyimpan...</>) : (<><Save className="w-5 h-5" /> Simpan Pengaturan</>)}
        </button>
        <button onClick={handleSeed} className="neu-btn-outline px-6 py-3 text-sm flex items-center gap-2">🌱 Reset & Seed Data</button>
      </div>
    </div>
  )
}

// ============= POPUP IKLAN TAB =============
function PopupTab() {
  const [popups, setPopups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    imageUrl: '',
    link: '',
    enabled: false,
    delay: 2000,
  })

  const fetchPopups = async () => {
    try {
      const res = await fetch('/api/popup')
      if (res.ok) {
        const data = await res.json()
        setPopups(data)
      }
    } catch (error) {
      console.error('Failed to fetch popups:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPopups()
  }, [])

  const resetForm = () => {
    setFormData({ title: '', description: '', imageUrl: '', link: '', enabled: false, delay: 2000 })
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (popup: any) => {
    setFormData({
      title: popup.title,
      description: popup.description || '',
      imageUrl: popup.imageUrl || '',
      link: popup.link || '',
      enabled: popup.enabled,
      delay: popup.delay || 2000,
    })
    setEditingId(popup.id)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.title) return
    try {
      const url = editingId ? `/api/popup/${editingId}` : '/api/popup'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formData.title,
          description: formData.description || null,
          imageUrl: formData.imageUrl || null,
          link: formData.link || null,
          enabled: formData.enabled,
          delay: formData.delay,
        }),
      })
      if (res.ok) {
        await fetchPopups()
        resetForm()
      }
    } catch (error) {
      console.error('Failed to save popup:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus popup ini?')) return
    try {
      await fetch(`/api/popup/${id}`, { method: 'DELETE' })
      await fetchPopups()
    } catch (error) {
      console.error('Failed to delete popup:', error)
    }
  }

  const handleToggleEnabled = async (popup: any) => {
    try {
      if (!popup.enabled) {
        for (const p of popups) {
          if (p.enabled && p.id !== popup.id) {
            await fetch(`/api/popup/${p.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ enabled: false }),
            })
          }
        }
      }
      await fetch(`/api/popup/${popup.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: !popup.enabled }),
      })
      await fetchPopups()
    } catch (error) {
      console.error('Failed to toggle popup:', error)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="font-black text-lg">📢 Popup Iklan</h3>
          <p className="text-sm font-bold text-muted-foreground">Atur popup promosi yang muncul di halaman utama</p>
        </div>
        <button onClick={() => { resetForm(); setShowForm(true) }} className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Tambah Popup
        </button>
      </div>

      <div className="neu-card-static p-4 mb-5 bg-neu-yellow/10">
        <div className="flex items-start gap-3">
          <Megaphone className="w-5 h-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-black text-sm">Cara Kerja Popup Iklan</p>
            <p className="text-xs text-muted-foreground font-semibold mt-1">
              Popup akan otomatis muncul saat user pertama kali membuka website. Hanya satu popup yang bisa aktif dalam satu waktu. Popup tidak akan muncul lagi pada kunjungan berikutnya dalam sesi yang sama.
            </p>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="neu-card-static p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-lg">{editingId ? '✏️ Edit Popup' : '➕ Tambah Popup'}</h3>
            <button onClick={resetForm} className="p-1"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-black mb-1.5 block">Judul Popup *</label>
              <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="🔥 Promo Spesial! Diskon 50%" />
            </div>
            <div>
              <label className="text-sm font-black mb-1.5 block">Deskripsi</label>
              <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold min-h-[80px] resize-y" placeholder="Dapatkan diskon spesial untuk pembelian pertama..." />
            </div>
            <div>
              <label className="text-sm font-black mb-1.5 flex items-center gap-2"><ImageIcon className="w-4 h-4" /> Gambar Popup</label>
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input type="text" value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="https://example.com/popup-image.png" />
                  <p className="text-[10px] font-bold text-muted-foreground mt-1">URL gambar atau upload file</p>
                </div>
                <label className="neu-btn px-3 py-2.5 text-xs flex items-center gap-2 cursor-pointer shrink-0"><Upload className="w-3.5 h-3.5" /> Upload<input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const uploadForm = new FormData(); uploadForm.append('file', file); try { const res = await fetch('/api/upload', { method: 'POST', body: uploadForm }); if (res.ok) { const data = await res.json(); setFormData({ ...formData, imageUrl: data.url }) } } catch (error) { console.error('Upload error:', error) } e.target.value = '' }} /></label>
              </div>
              {formData.imageUrl && (
                <div className="mt-3 flex items-start gap-3">
                  <div className="w-20 h-20 rounded-xl border-3 border-[#1a1a1a] overflow-hidden shrink-0 bg-gray-100"><img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} /></div>
                  <div className="flex-1 min-w-0"><p className="text-xs font-bold text-muted-foreground truncate">{formData.imageUrl}</p><button onClick={() => setFormData({ ...formData, imageUrl: '' })} className="text-xs font-bold text-red-500 hover:underline mt-1">Hapus gambar</button></div>
                </div>
              )}
            </div>
            <div>
              <label className="text-sm font-black mb-1.5 block">Link Tujuan (opsional)</label>
              <input type="text" value={formData.link} onChange={(e) => setFormData({ ...formData, link: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="https://example.com/promo" />
              <p className="text-[10px] font-bold text-muted-foreground mt-1">User akan diarahkan ke link ini saat klik tombol popup</p>
            </div>
            <div>
              <label className="text-sm font-black mb-1.5 flex items-center gap-2"><Clock className="w-4 h-4" /> Delay Tampil (ms)</label>
              <input type="number" value={formData.delay} onChange={(e) => setFormData({ ...formData, delay: parseInt(e.target.value) || 2000 })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="2000" min={0} step={500} />
              <p className="text-[10px] font-bold text-muted-foreground mt-1">Waktu tunggu sebelum popup muncul (milidetik). 2000ms = 2 detik</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={() => setFormData({ ...formData, enabled: !formData.enabled })} className={`flex items-center gap-2 px-4 py-2.5 border-3 rounded-xl text-sm font-bold transition-all ${formData.enabled ? 'bg-neu-green border-[#1a1a1a] shadow-[3px_3px_0_0_#1a1a1a]' : 'bg-white border-[#1a1a1a] shadow-[2px_2px_0_0_#1a1a1a] opacity-60'}`}>
                {formData.enabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                {formData.enabled ? 'Aktif' : 'Nonaktif'}
              </button>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="neu-btn-green px-6 py-2.5 flex items-center gap-2"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button>
              <button onClick={resetForm} className="neu-btn-outline px-6 py-2.5">Batal</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {loading ? (
          <div className="neu-card-static p-8 text-center">
            <div className="w-6 h-6 border-3 border-[#1a1a1a] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="font-bold text-sm mt-3 text-muted-foreground">Memuat popup...</p>
          </div>
        ) : popups.length === 0 ? (
          <div className="neu-card-static p-8 text-center">
            <p className="text-4xl mb-3">📢</p>
            <p className="font-black text-lg">Belum Ada Popup Iklan</p>
            <p className="text-sm text-muted-foreground font-semibold mt-1">Buat popup promosi pertama Anda</p>
          </div>
        ) : (
          popups.map((popup) => (
            <div key={popup.id} className="neu-card-static p-4">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl border-3 border-[#1a1a1a] shrink-0 overflow-hidden bg-gray-100">
                  {popup.imageUrl ? (
                    <img src={popup.imageUrl} alt={popup.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl">📢</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-black truncate">{popup.title}</p>
                    <span className={`neu-badge text-[10px] ${popup.enabled ? 'bg-neu-green text-[#1a1a1a]' : 'bg-gray-200 text-gray-500'}`}>
                      {popup.enabled ? '✅ Aktif' : '⏸️ Nonaktif'}
                    </span>
                  </div>
                  {popup.description && (
                    <p className="text-xs text-muted-foreground font-semibold mt-1 line-clamp-2">{popup.description}</p>
                  )}
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground font-semibold">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {popup.delay}ms</span>
                    {popup.link && <span className="flex items-center gap-1"><Globe className="w-3 h-3" /> {popup.link.length > 30 ? popup.link.substring(0, 30) + '...' : popup.link}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => handleToggleEnabled(popup)} className={`p-2 rounded-lg transition-colors ${popup.enabled ? 'hover:bg-red-50 text-red-500' : 'hover:bg-neu-green/20 text-neu-green'}`} title={popup.enabled ? 'Nonaktifkan' : 'Aktifkan'}>
                    {popup.enabled ? <ToggleRight className="w-5 h-5" /> : <ToggleLeft className="w-5 h-5" />}
                  </button>
                  <button onClick={() => handleEdit(popup)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleDelete(popup.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
