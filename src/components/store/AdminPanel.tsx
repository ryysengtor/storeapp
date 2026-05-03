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
} from 'lucide-react'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

type AdminTab = 'products' | 'categories' | 'badges' | 'payment' | 'orders' | 'settings'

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
      {activeTab === 'settings' && <SettingsTab />}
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
      {/* Section tabs */}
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

      {/* QRIS Section */}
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

          {/* QRIS image upload */}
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

      {/* E-Wallet / Bank Section */}
      {(activeSection === 'ewallet' || activeSection === 'bank') && (
        <div>
          <button
            onClick={() => { resetForm(); setFormData({ ...formData, type: activeSection }); setShowForm(true) }}
            className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5"
          >
            <Plus className="w-4 h-4" />
            Tambah {activeSection === 'ewallet' ? 'E-Wallet' : 'Bank'}
          </button>

          {/* Form */}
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
                      <input
                        type="text"
                        value={formData.icon}
                        onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                        className="neu-input w-full px-3 py-2.5 text-sm font-semibold text-center"
                        placeholder="💙"
                      />
                    </div>
                    <div className="flex-1">
                      <label className="text-sm font-black mb-1.5 block">Warna</label>
                      <input
                        type="color"
                        value={formData.color}
                        onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                        className="w-full h-[38px] border-3 border-[#1a1a1a] rounded-lg cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {activeSection === 'ewallet' && (
                  <div>
                    <label className="text-sm font-black mb-1.5 block">Nomor E-Wallet</label>
                    <input
                      type="text"
                      value={formData.accountNo}
                      onChange={(e) => setFormData({ ...formData, accountNo: e.target.value })}
                      className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                      placeholder="08xxxxxxxxxx"
                    />
                  </div>
                )}

                {activeSection === 'bank' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-sm font-black mb-1.5 block">Nomor Rekening</label>
                      <input
                        type="text"
                        value={formData.accountNo}
                        onChange={(e) => setFormData({ ...formData, accountNo: e.target.value })}
                        className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                        placeholder="1234567890"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-black mb-1.5 block">Nama Pemilik Rekening</label>
                      <input
                        type="text"
                        value={formData.accountName}
                        onChange={(e) => setFormData({ ...formData, accountName: e.target.value })}
                        className="neu-input w-full px-4 py-2.5 text-sm font-semibold"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>
                )}

                <div className="flex gap-3 pt-2">
                  <button onClick={handleSave} className="neu-btn-green px-5 py-2.5 text-sm flex items-center gap-2">
                    <Save className="w-4 h-4" />
                    {editingId ? 'Update' : 'Simpan'}
                  </button>
                  <button onClick={resetForm} className="neu-btn-outline px-5 py-2.5 text-sm">Batal</button>
                </div>
              </div>
            </div>
          )}

          {/* Methods list */}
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
                      <div
                        className="w-10 h-10 border-3 border-[#1a1a1a] rounded-lg flex items-center justify-center text-lg shrink-0"
                        style={{ background: method.color || '#f5f0e8' }}
                      >
                        {method.icon || (method.type === 'ewallet' ? '📱' : '🏦')}
                      </div>
                      <div>
                        <p className="font-black">{method.name}</p>
                        {method.type === 'ewallet' && method.accountNo && (
                          <p className="text-xs font-bold text-muted-foreground">{method.accountNo}</p>
                        )}
                        {method.type === 'bank' && (
                          <p className="text-xs font-bold text-muted-foreground">
                            {method.accountNo}{method.accountName ? ` a/n ${method.accountName}` : ''}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => toggleEnabled(method)}
                        className="cursor-pointer"
                        title={method.enabled ? 'Nonaktifkan' : 'Aktifkan'}
                      >
                        {method.enabled ? (
                          <ToggleRight className="w-8 h-8 text-neu-green" />
                        ) : (
                          <ToggleLeft className="w-8 h-8 text-gray-400" />
                        )}
                      </button>
                      <button onClick={() => handleEdit(method)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(method.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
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

// ============= PRODUCTS TAB =============
function ProductsTab() {
  const { products, fetchProducts, categories, badges, fetchCategories, fetchBadges } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    usage: '',
    imageUrl: '',
    categoryId: '',
    selectedBadges: [] as string[],
    variants: [{ name: '', duration: 1, price: 0 }],
  })

  useEffect(() => {
    fetchCategories()
    fetchBadges()
  }, [])

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      usage: '',
      imageUrl: '',
      categoryId: '',
      selectedBadges: [],
      variants: [{ name: '', duration: 1, price: 0 }],
    })
    setEditingId(null)
    setShowForm(false)
  }

  const handleEdit = (product: any) => {
    setFormData({
      name: product.name,
      description: product.description || '',
      usage: product.usage || '',
      imageUrl: product.imageUrl || '',
      categoryId: product.categoryId || '',
      selectedBadges: product.badges?.map((pb: any) => pb.badge.id) || [],
      variants: product.variants?.length
        ? product.variants.map((v: any) => ({ name: v.name, duration: v.duration, price: v.price }))
        : [{ name: '', duration: 1, price: 0 }],
    })
    setEditingId(product.id)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.name) return
    try {
      const url = editingId ? `/api/products/${editingId}` : '/api/products'
      const method = editingId ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description || null,
          usage: formData.usage || null,
          imageUrl: formData.imageUrl || null,
          categoryId: formData.categoryId || null,
          badges: formData.selectedBadges,
          variants: formData.variants.filter((v) => v.name),
        }),
      })
      if (res.ok) {
        await fetchProducts()
        resetForm()
      }
    } catch (error) {
      console.error('Failed to save product:', error)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus produk ini?')) return
    try {
      await fetch(`/api/products/${id}`, { method: 'DELETE' })
      await fetchProducts()
    } catch (error) {
      console.error('Failed to delete product:', error)
    }
  }

  const addVariant = () => {
    setFormData({ ...formData, variants: [...formData.variants, { name: '', duration: 1, price: 0 }] })
  }

  const removeVariant = (index: number) => {
    setFormData({ ...formData, variants: formData.variants.filter((_, i) => i !== index) })
  }

  const updateVariant = (index: number, field: string, value: any) => {
    const updated = [...formData.variants]
    updated[index] = { ...updated[index], [field]: value }
    setFormData({ ...formData, variants: updated })
  }

  const toggleBadge = (badgeId: string) => {
    const selected = formData.selectedBadges.includes(badgeId)
      ? formData.selectedBadges.filter((id) => id !== badgeId)
      : [...formData.selectedBadges, badgeId]
    setFormData({ ...formData, selectedBadges: selected })
  }

  return (
    <div>
      <button onClick={() => { resetForm(); setShowForm(true) }} className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5">
        <Plus className="w-4 h-4" /> Tambah Produk
      </button>

      {showForm && (
        <div className="neu-card-static p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-black text-lg">{editingId ? '✏️ Edit Produk' : '➕ Tambah Produk'}</h3>
            <button onClick={resetForm} className="p-1"><X className="w-5 h-5" /></button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-black mb-1.5 block">Nama Produk *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="YouTube Premium" />
              </div>
              <div>
                <label className="text-sm font-black mb-1.5 block">Kategori</label>
                <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold">
                  <option value="">-- Pilih Kategori --</option>
                  {categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>))}
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-black mb-1.5 block">Deskripsi</label>
              <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold min-h-[80px] resize-y" placeholder="Deskripsi lengkap produk..." />
            </div>
            <div>
              <label className="text-sm font-black mb-1.5 block">Cara Penggunaan</label>
              <textarea value={formData.usage} onChange={(e) => setFormData({ ...formData, usage: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold min-h-[60px] resize-y" placeholder="Cara penggunaan produk..." />
            </div>
            <div>
              <label className="text-sm font-black mb-1.5 flex items-center gap-2">
                <ImageIcon className="w-4 h-4" /> Gambar Produk
              </label>
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input type="text" value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="https://example.com/image.png" />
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
                        const res = await fetch('/api/upload', {
                          method: 'POST',
                          body: uploadForm,
                        })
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
              {/* Image preview */}
              {formData.imageUrl && (
                <div className="mt-3 flex items-start gap-3">
                  <div className="w-20 h-20 rounded-xl border-3 border-[#1a1a1a] overflow-hidden shrink-0 bg-gray-100">
                    <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-muted-foreground truncate">{formData.imageUrl}</p>
                    <button
                      onClick={() => setFormData({ ...formData, imageUrl: '' })}
                      className="text-xs font-bold text-red-500 hover:underline mt-1"
                    >
                      Hapus gambar
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div>
              <label className="text-sm font-black mb-2 block">Badge Produk</label>
              <div className="flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <button key={badge.id} onClick={() => toggleBadge(badge.id)} className={`neu-badge cursor-pointer transition-all ${formData.selectedBadges.includes(badge.id) ? 'opacity-100' : 'opacity-50'}`} style={{ background: badge.color, color: 'white' }}>
                    {badge.icon} {badge.name} {formData.selectedBadges.includes(badge.id) && ' ✓'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-black">Varian Produk</label>
                <button onClick={addVariant} className="neu-btn px-3 py-1 text-xs flex items-center gap-1"><Plus className="w-3 h-3" /> Tambah Varian</button>
              </div>
              <div className="space-y-3">
                {formData.variants.map((variant, index) => (
                  <div key={index} className="flex gap-2 items-start">
                    <div className="flex-1"><input type="text" value={variant.name} onChange={(e) => updateVariant(index, 'name', e.target.value)} className="neu-input w-full px-3 py-2 text-sm font-semibold" placeholder="1 Bulan" /></div>
                    <div className="w-20"><input type="number" value={variant.duration} onChange={(e) => updateVariant(index, 'duration', parseInt(e.target.value) || 0)} className="neu-input w-full px-3 py-2 text-sm font-semibold" placeholder="1" /></div>
                    <div className="w-36"><input type="number" value={variant.price || ''} onChange={(e) => updateVariant(index, 'price', parseInt(e.target.value) || 0)} className="neu-input w-full px-3 py-2 text-sm font-semibold" placeholder="25000" /></div>
                    {formData.variants.length > 1 && (<button onClick={() => removeVariant(index)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>)}
                  </div>
                ))}
              </div>
              <div className="flex gap-4 mt-2 text-xs font-bold text-muted-foreground">
                <span className="flex-1">Nama Varian</span><span className="w-20">Durasi (bln)</span><span className="w-36">Harga (Rp)</span><span className="w-8"></span>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="neu-btn-green px-6 py-2.5 flex items-center gap-2"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button>
              <button onClick={resetForm} className="neu-btn-outline px-6 py-2.5">Batal</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {products.map((product) => (
          <div key={product.id} className="neu-card-static p-4 flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl border-3 border-[#1a1a1a] flex items-center justify-center text-2xl shrink-0 overflow-hidden" style={{ background: product.imageUrl ? 'transparent' : '#f5f0e8' }}>
              {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" /> : '📦'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="font-black truncate">{product.name}</p>
                {product.badges?.map((pb: any) => (<span key={pb.badge.id} className="neu-badge text-white text-[10px]" style={{ background: pb.badge.color }}>{pb.badge.icon} {pb.badge.name}</span>))}
              </div>
              <p className="text-xs text-muted-foreground font-semibold">{product.category?.name || 'Tanpa kategori'} • {product.variants?.length || 0} varian</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button onClick={() => handleEdit(product)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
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

  const handleSave = async () => {
    if (!name) return
    try {
      const url = editingId ? `/api/categories/${editingId}` : '/api/categories'
      const res = await fetch(url, { method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, icon: icon || null }) })
      if (res.ok) { await fetchCategories(); resetForm() }
    } catch (error) { console.error('Failed to save category:', error) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus kategori ini?')) return
    try { await fetch(`/api/categories/${id}`, { method: 'DELETE' }); await fetchCategories() } catch (error) { console.error('Failed to delete category:', error) }
  }

  return (
    <div>
      <button onClick={() => { resetForm(); setShowForm(true) }} className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5"><Plus className="w-4 h-4" /> Tambah Kategori</button>
      {showForm && (
        <div className="neu-card-static p-5 mb-6">
          <div className="flex items-center justify-between mb-4"><h3 className="font-black">{editingId ? '✏️ Edit Kategori' : '➕ Tambah Kategori'}</h3><button onClick={resetForm}><X className="w-5 h-5" /></button></div>
          <div className="flex gap-3 items-end">
            <div className="w-16"><label className="text-sm font-black mb-1.5 block">Icon</label><input type="text" value={icon} onChange={(e) => setIcon(e.target.value)} className="neu-input w-full px-3 py-2.5 text-sm font-semibold text-center" placeholder="📺" /></div>
            <div className="flex-1"><label className="text-sm font-black mb-1.5 block">Nama *</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="Streaming" /></div>
            <button onClick={handleSave} className="neu-btn-green px-4 py-2.5 text-sm flex items-center gap-2"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button>
            <button onClick={resetForm} className="neu-btn-outline px-4 py-2.5 text-sm">Batal</button>
          </div>
        </div>
      )}
      <div className="space-y-3">
        {categories.map((cat) => (
          <div key={cat.id} className="neu-card-static p-4 flex items-center justify-between">
            <div className="flex items-center gap-3"><span className="text-2xl">{cat.icon || '📁'}</span><span className="font-black">{cat.name}</span></div>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(cat)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(cat.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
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

  const handleSave = async () => {
    if (!name) return
    try {
      const url = editingId ? `/api/badges/${editingId}` : '/api/badges'
      const res = await fetch(url, { method: editingId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, icon: icon || null, color }) })
      if (res.ok) { await fetchBadges(); resetForm() }
    } catch (error) { console.error('Failed to save badge:', error) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus badge ini?')) return
    try { await fetch(`/api/badges/${id}`, { method: 'DELETE' }); await fetchBadges() } catch (error) { console.error('Failed to delete badge:', error) }
  }

  return (
    <div>
      <button onClick={() => { resetForm(); setShowForm(true) }} className="neu-btn px-4 py-2.5 text-sm flex items-center gap-2 mb-5"><Plus className="w-4 h-4" /> Tambah Badge</button>
      {showForm && (
        <div className="neu-card-static p-5 mb-6">
          <div className="flex items-center justify-between mb-4"><h3 className="font-black">{editingId ? '✏️ Edit Badge' : '➕ Tambah Badge'}</h3><button onClick={resetForm}><X className="w-5 h-5" /></button></div>
          <div className="flex gap-3 items-end flex-wrap">
            <div className="w-16"><label className="text-sm font-black mb-1.5 block">Icon</label><input type="text" value={icon} onChange={(e) => setIcon(e.target.value)} className="neu-input w-full px-3 py-2.5 text-sm font-semibold text-center" placeholder="🔥" /></div>
            <div className="flex-1 min-w-[150px]"><label className="text-sm font-black mb-1.5 block">Nama *</label><input type="text" value={name} onChange={(e) => setName(e.target.value)} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="Populer" /></div>
            <div className="w-32"><label className="text-sm font-black mb-1.5 block">Warna</label><div className="flex gap-2 items-center"><input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-10 h-10 border-3 border-[#1a1a1a] rounded-lg cursor-pointer" /><span className="text-xs font-bold">{color}</span></div></div>
            <div className="flex gap-2">
              <button onClick={handleSave} className="neu-btn-green px-4 py-2.5 text-sm flex items-center gap-2"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button>
              <button onClick={resetForm} className="neu-btn-outline px-4 py-2.5 text-sm">Batal</button>
            </div>
          </div>
        </div>
      )}
      <div className="space-y-3">
        {badges.map((badge) => (
          <div key={badge.id} className="neu-card-static p-4 flex items-center justify-between">
            <span className="neu-badge text-white text-sm px-3 py-1" style={{ background: badge.color }}>{badge.icon} {badge.name}</span>
            <div className="flex gap-2">
              <button onClick={() => handleEdit(badge)} className="p-2 hover:bg-neu-yellow rounded-lg transition-colors"><Pencil className="w-4 h-4" /></button>
              <button onClick={() => handleDelete(badge.id)} className="p-2 hover:bg-red-100 text-red-500 rounded-lg transition-colors"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ============= ORDERS TAB =============
function OrdersTab() {
  const { orders, fetchOrders } = useStore()

  useEffect(() => { fetchOrders() }, [])

  const statusColors: Record<string, string> = { pending: 'bg-neu-yellow', paid: 'bg-neu-blue text-white', processing: 'bg-neu-orange', completed: 'bg-neu-green', cancelled: 'bg-neu-red text-white' }

  const handleUpdateStatus = async (id: string, status: string) => {
    try { await fetch(`/api/orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) }); await fetchOrders() } catch (error) { console.error('Failed to update order:', error) }
  }

  return (
    <div>
      <div className="space-y-3">
        {orders.length === 0 ? (
          <div className="neu-card-static p-8 text-center"><p className="text-4xl mb-3">📭</p><p className="font-black text-lg">Belum Ada Pesanan</p></div>
        ) : (
          orders.map((order) => (
            <div key={order.id} className="neu-card-static p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="neu-badge bg-neu-cream font-mono">{order.transactionCode}</span>
                    <span className={`neu-badge ${statusColors[order.status] || 'bg-gray-200'}`}>{order.status.toUpperCase()}</span>
                  </div>
                  <div className="mt-2 space-y-1 text-sm">
                    <p><span className="font-bold">👤</span> {order.customerName}</p>
                    <p><span className="font-bold">📱</span> {order.customerPhone}</p>
                    <p><span className="font-bold">📦</span> {order.product?.name || '-'}</p>
                    <p><span className="font-bold">🏷️</span> {order.variant?.name || '-'}</p>
                    <p><span className="font-bold">💰</span> {order.variant ? formatPrice(order.variant.price) : '-'}</p>
                    <p><span className="font-bold">💳</span> {order.paymentMethod}</p>
                  </div>
                </div>
                <div className="flex flex-col gap-1 shrink-0">
                  {order.status === 'pending' && (<><button onClick={() => handleUpdateStatus(order.id, 'paid')} className="neu-btn-green px-3 py-1.5 text-xs">✅ Lunas</button><button onClick={() => handleUpdateStatus(order.id, 'processing')} className="neu-btn px-3 py-1.5 text-xs">⏳ Proses</button><button onClick={() => handleUpdateStatus(order.id, 'cancelled')} className="neu-btn-outline px-3 py-1.5 text-xs text-red-500">❌ Batal</button></>)}
                  {order.status === 'paid' && (<button onClick={() => handleUpdateStatus(order.id, 'processing')} className="neu-btn px-3 py-1.5 text-xs">⏳ Proses</button>)}
                  {order.status === 'processing' && (<button onClick={() => handleUpdateStatus(order.id, 'completed')} className="neu-btn-green px-3 py-1.5 text-xs">✅ Selesai</button>)}
                </div>
              </div>
              <p className="text-xs text-muted-foreground font-semibold mt-2">{new Date(order.createdAt).toLocaleString('id-ID')}</p>
            </div>
          ))
        )}
      </div>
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
          <div><label className="text-sm font-black mb-1.5 flex items-center gap-2"><ImageIcon className="w-4 h-4" /> URL Banner</label><input type="text" value={formData.bannerUrl} onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })} className="neu-input w-full px-4 py-2.5 text-sm font-semibold" placeholder="https://example.com/banner.png" /></div>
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
          {saved ? (<><CheckCircleIcon className="w-5 h-5" /> Tersimpan!</>) : isSaving ? (<><div className="w-5 h-5 border-3 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" /> Menyimpan...</>) : (<><Save className="w-5 h-5" /> Simpan Pengaturan</>)}
        </button>
        <button onClick={handleSeed} className="neu-btn-outline px-6 py-3 text-sm flex items-center gap-2">🌱 Reset & Seed Data</button>
      </div>
    </div>
  )
}

function CheckCircleIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}
