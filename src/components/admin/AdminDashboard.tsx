'use client'

import { useStore } from '@/lib/store'
import { useState, useEffect } from 'react'
import {
  LayoutDashboard,
  Package,
  Monitor,
  Tags,
  Award,
  ShoppingCart,
  CreditCard,
  ImagePlus,
  Palette,
  Settings,
  KeyRound,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  Image as ImageIcon,
  Upload,
  QrCode,
  Building2,
  Smartphone,
  ToggleLeft,
  ToggleRight,
  Sun,
  Moon,
  CheckCircle,
  Download,
  Menu,
  ChevronLeft,
  Eye,
  EyeOff,
  AlertCircle,
  Clock,
  TrendingUp,
  Users,
  DollarSign,
  Copy,
  Mail,
  Key,
  Info,
  UserCheck,
  Send,
  Bot,
  Check,
  Wifi,
  WifiOff,
  RefreshCw,
  Terminal,
  MessageSquare,
  Zap,
} from 'lucide-react'

function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

type AdminTab =
  | 'dashboard'
  | 'premium-products'
  | 'digital-products'
  | 'categories'
  | 'badges'
  | 'orders'
  | 'payment'
  | 'banners'
  | 'theme'
  | 'settings'
  | 'account-stock'
  | 'users'
  | 'telegram'

interface AdminDashboardProps {
  onLogout: () => void
}

const sidebarItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'premium-products', label: 'Produk Premium', icon: Package },
  { id: 'digital-products', label: 'Produk Digital', icon: Monitor },
  { id: 'categories', label: 'Kategori', icon: Tags },
  { id: 'badges', label: 'Badge', icon: Award },
  { id: 'orders', label: 'Pesanan', icon: ShoppingCart },
  { id: 'payment', label: 'Pembayaran', icon: CreditCard },
  { id: 'banners', label: 'Banner', icon: ImagePlus },
  { id: 'theme', label: 'Tema', icon: Palette },
  { id: 'settings', label: 'Pengaturan', icon: Settings },
  { id: 'account-stock', label: 'Stok Akun', icon: KeyRound },
  { id: 'users', label: 'Pengguna', icon: Users },
  { id: 'telegram', label: 'Telegram', icon: Send },
]

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Close mobile menu when switching tabs
  const handleTabChange = (tab: AdminTab) => {
    setActiveTab(tab)
    setMobileMenuOpen(false)
  }

  return (
    <div className="flex h-screen overflow-hidden bg-[#FFF8E7]">
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar - Neubrutalism Style */}
      <aside
        className={`fixed lg:relative z-50 h-full bg-white transition-all duration-300 flex flex-col border-r-3 border-[#1a1a1a] ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[250px]'
        } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        {/* Sidebar header */}
        <div className="flex items-center justify-between px-4 h-16 border-b-3 border-[#1a1a1a] shrink-0 bg-neu-yellow">
          {!sidebarCollapsed && (
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 bg-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0">
                <Package className="w-4 h-4 text-white" />
              </div>
              <span className="font-black text-sm truncate text-[#1a1a1a]">ADMIN PANEL</span>
            </div>
          )}
          <button
            onClick={() => {
              if (window.innerWidth < 1024) {
                setMobileMenuOpen(false)
              } else {
                setSidebarCollapsed(!sidebarCollapsed)
              }
            }}
            className="p-1.5 hover:bg-[#1a1a1a]/10 rounded-lg transition-colors hidden lg:flex"
          >
            <ChevronLeft className={`w-4 h-4 transition-transform text-[#1a1a1a] ${sidebarCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1.5">
          {sidebarItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                onClick={() => handleTabChange(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-[#1a1a1a] text-white border-2 border-[#1a1a1a] shadow-[3px_3px_0_0_#1a1a1a] -translate-x-0.5 -translate-y-0.5 rounded-lg'
                    : 'text-[#1a1a1a] hover:bg-neu-yellow/30 rounded-lg border-2 border-transparent'
                }`}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-white' : ''}`} />
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        {/* Logout button */}
        <div className="px-2 pb-3 border-t-3 border-[#1a1a1a] pt-3">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold text-[#1a1a1a] hover:bg-neu-red/20 border-2 border-transparent hover:border-[#1a1a1a] transition-all"
            title={sidebarCollapsed ? 'Logout' : undefined}
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar - Neubrutalism */}
        <header className="h-16 bg-white border-b-3 border-[#1a1a1a] flex items-center justify-between px-4 lg:px-6 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 hover:bg-neu-yellow rounded-lg lg:hidden border-2 border-[#1a1a1a] shadow-[2px_2px_0_0_#1a1a1a]"
            >
              <Menu className="w-5 h-5 text-[#1a1a1a]" />
            </button>
            <h1 className="text-lg font-black text-[#1a1a1a]">
              {sidebarItems.find((i) => i.id === activeTab)?.label || 'Dashboard'}
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 bg-neu-pink border-2 border-[#1a1a1a] rounded-full flex items-center justify-center shadow-[2px_2px_0_0_#1a1a1a]">
              <span className="text-white text-xs font-black">A</span>
            </div>
          </div>
        </header>

        {/* Content area */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {activeTab === 'dashboard' && <DashboardOverview />}
          {activeTab === 'premium-products' && <ProductsTab type="premium" />}
          {activeTab === 'digital-products' && <ProductsTab type="digital" />}
          {activeTab === 'categories' && <CategoriesTab />}
          {activeTab === 'badges' && <BadgesTab />}
          {activeTab === 'orders' && <OrdersTab />}
          {activeTab === 'payment' && <PaymentMethodsTab />}
          {activeTab === 'banners' && <BannersTab />}
          {activeTab === 'theme' && <ThemeTab />}
          {activeTab === 'settings' && <SettingsTab />}
          {activeTab === 'account-stock' && <AccountStockTab />}
          {activeTab === 'users' && <UsersTab />}
          {activeTab === 'telegram' && <TelegramTab />}
        </main>
      </div>
    </div>
  )
}

// ============= DASHBOARD OVERVIEW =============
function DashboardOverview() {
  const { products, orders, fetchProducts, fetchOrders, fetchCategories, fetchBadges, fetchPaymentMethods, fetchBanners, fetchSettings } = useStore()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const init = async () => {
      await Promise.all([
        fetchProducts(),
        fetchOrders(),
        fetchCategories(),
        fetchBadges(),
        fetchPaymentMethods(),
        fetchBanners(),
        fetchSettings(),
      ])
      setMounted(true)
    }
    init()
  }, [])

  if (!mounted) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#1a1a2e] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const pendingOrders = orders.filter((o) => o.status === 'pending')
  const processingOrders = orders.filter((o) => o.status === 'processing')
  const successOrders = orders.filter((o) => o.status === 'success')
  const cancelledOrders = orders.filter((o) => o.status === 'cancelled')
  const totalRevenue = successOrders.reduce((sum, o) => sum + (o.variant?.price || 0), 0)
  const recentOrders = [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5)

  const stats = [
    { label: 'Total Produk', value: products.length, icon: Package, color: 'bg-blue-50 text-blue-600' },
    { label: 'Total Pesanan', value: orders.length, icon: ShoppingCart, color: 'bg-purple-50 text-purple-600' },
    { label: 'Pendapatan', value: formatPrice(totalRevenue), icon: DollarSign, color: 'bg-green-50 text-green-600' },
    { label: 'Menunggu', value: pendingOrders.length, icon: Clock, color: 'bg-yellow-50 text-yellow-600' },
  ]

  const orderStatuses = [
    { label: 'Pending', count: pendingOrders.length, color: 'bg-yellow-100 text-yellow-700' },
    { label: 'Diproses', count: processingOrders.length, color: 'bg-blue-100 text-blue-700' },
    { label: 'Sukses', count: successOrders.length, color: 'bg-green-100 text-green-700' },
    { label: 'Dibatalkan', count: cancelledOrders.length, color: 'bg-red-100 text-red-700' },
  ]

  return (
    <div className="space-y-6">
      {/* Stats cards - Neubrutalism */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div key={stat.label} className="bg-white border-3 border-[#1a1a1a] rounded-xl p-5 shadow-[4px_4px_0_0_#1a1a1a]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold text-gray-500">{stat.label}</p>
                  <p className="text-2xl font-black text-[#1a1a1a] mt-1">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center border-2 border-[#1a1a1a] ${stat.color}`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Order status breakdown - Neubrutalism */}
      <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-5 shadow-[4px_4px_0_0_#1a1a1a]">
        <h3 className="text-base font-black text-[#1a1a1a] mb-4">Status Pesanan</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {orderStatuses.map((s) => (
            <div key={s.label} className={`rounded-xl px-4 py-3 text-center border-2 border-[#1a1a1a] ${s.color}`}>
              <p className="text-2xl font-black">{s.count}</p>
              <p className="text-xs font-bold mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent orders - Neubrutalism */}
      <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-5 shadow-[4px_4px_0_0_#1a1a1a]">
        <h3 className="text-base font-black text-[#1a1a1a] mb-4">Pesanan Terbaru</h3>
        {recentOrders.length === 0 ? (
          <p className="text-sm font-bold text-gray-500 text-center py-8">Belum ada pesanan</p>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {recentOrders.map((order) => (
              <div key={order.id} className="flex items-center justify-between p-3 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg">
                <div className="min-w-0">
                  <p className="text-sm font-black text-[#1a1a1a] truncate">{order.product?.name || '-'}</p>
                  <p className="text-xs font-semibold text-gray-500">{order.customerName} &middot; {order.transactionCode}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0 ml-3">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-lg border-2 border-[#1a1a1a] ${
                    order.status === 'pending' ? 'bg-neu-yellow text-[#1a1a1a]' :
                    order.status === 'processing' ? 'bg-neu-blue text-white' :
                    order.status === 'success' ? 'bg-neu-green text-[#1a1a1a]' :
                    order.status === 'cancelled' ? 'bg-neu-red text-white' :
                    'bg-gray-100 text-gray-700'
                  }`}>
                    {order.status === 'pending' ? 'Pending' :
                     order.status === 'processing' ? 'Diproses' :
                     order.status === 'success' ? 'Sukses' :
                     order.status === 'cancelled' ? 'Dibatalkan' : order.status}
                  </span>
                  {order.variant && (
                    <span className="text-xs font-bold text-gray-500">{formatPrice(order.variant.price)}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ============= PRODUCTS TAB =============
function ProductsTab({ type }: { type: 'premium' | 'digital' }) {
  const { products, fetchProducts, categories, badges, fetchCategories, fetchBadges } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: '', description: '', usage: '', imageUrl: '', categoryId: '', selectedBadges: [] as string[],
    type: type as 'premium' | 'digital', downloadUrl: '',
    variants: [{ name: '', duration: 1, price: 0 }],
  })

  useEffect(() => { fetchCategories(); fetchBadges() }, [])

  const resetForm = () => {
    setFormData({ name: '', description: '', usage: '', imageUrl: '', categoryId: '', selectedBadges: [], type, downloadUrl: '', variants: [{ name: '', duration: 1, price: 0 }] })
    setEditingId(null); setShowForm(false)
  }

  const handleEdit = (product: any) => {
    setFormData({
      name: product.name, description: product.description || '', usage: product.usage || '', imageUrl: product.imageUrl || '',
      categoryId: product.categoryId || '', selectedBadges: product.badges?.map((pb: any) => pb.badge.id) || [],
      type: product.type || type, downloadUrl: product.downloadUrl || '',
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

  const filteredProducts = products.filter((p) => p.type === type)

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">{filteredProducts.length} {type === 'premium' ? 'aplikasi premium' : 'produk digital'}</p>
        <button
          onClick={() => { resetForm(); setShowForm(true) }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1a1a2e] text-white text-sm font-medium rounded-lg hover:bg-[#2a2a4e] transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah {type === 'premium' ? 'Premium' : 'Digital'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-base font-semibold text-gray-900">{editingId ? 'Edit Produk' : 'Tambah Produk'}</h3>
            <button onClick={resetForm} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Produk *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="YouTube Premium" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Kategori</label>
                <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent">
                  <option value="">-- Pilih Kategori --</option>
                  {categories.map((cat) => (<option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>))}
                </select>
              </div>
            </div>

            {/* Download URL for digital products */}
            {formData.type === 'digital' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Download className="w-4 h-4" /> Link Download File
                </label>
                <input type="text" value={formData.downloadUrl} onChange={(e) => setFormData({ ...formData, downloadUrl: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="https://drive.google.com/file/d/xxx" />
                <p className="text-xs text-gray-400 mt-1">Link file download yang akan diberikan setelah transaksi disetujui</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Deskripsi</label>
              <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent min-h-[80px] resize-y" placeholder="Deskripsi lengkap produk..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Cara Penggunaan</label>
              <textarea value={formData.usage} onChange={(e) => setFormData({ ...formData, usage: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent min-h-[60px] resize-y" placeholder="Cara penggunaan produk..." />
            </div>

            {/* Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5"><ImageIcon className="w-4 h-4" /> Gambar Produk</label>
              <div className="flex gap-3 items-start">
                <div className="flex-1">
                  <input type="text" value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="https://example.com/image.png" />
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-gray-300 rounded-lg text-sm cursor-pointer hover:bg-gray-50 shrink-0">
                  <Upload className="w-4 h-4" /> Upload
                  <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const uploadForm = new FormData(); uploadForm.append('file', file); try { const res = await fetch('/api/upload', { method: 'POST', body: uploadForm }); if (res.ok) { const data = await res.json(); setFormData({ ...formData, imageUrl: data.url }) } else { alert('Gagal upload gambar') } } catch (error) { console.error('Upload error:', error) } e.target.value = '' }} />
                </label>
              </div>
              {formData.imageUrl && (
                <div className="mt-3 flex items-start gap-3">
                  <div className="w-16 h-16 rounded-lg border border-gray-200 overflow-hidden shrink-0 bg-gray-50">
                    <img src={formData.imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                  </div>
                  <button onClick={() => setFormData({ ...formData, imageUrl: '' })} className="text-xs text-red-500 hover:underline">Hapus gambar</button>
                </div>
              )}
            </div>

            {/* Badges */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Badge Produk</label>
              <div className="flex flex-wrap gap-2">
                {badges.map((badge) => (
                  <button key={badge.id} onClick={() => toggleBadge(badge.id)} className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${formData.selectedBadges.includes(badge.id) ? 'opacity-100 ring-2 ring-offset-1' : 'opacity-50'}`} style={{ background: badge.color, color: 'white', ringColor: badge.color }}>
                    {badge.icon} {badge.name} {formData.selectedBadges.includes(badge.id) && '✓'}
                  </button>
                ))}
              </div>
            </div>

            {/* Variants for premium */}
            {formData.type === 'premium' && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Varian Produk</label>
                  <button onClick={addVariant} className="text-xs text-[#1a1a2e] font-medium hover:underline flex items-center gap-1"><Plus className="w-3 h-3" /> Tambah</button>
                </div>
                <div className="space-y-2">
                  {formData.variants.map((variant, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <input type="text" value={variant.name} onChange={(e) => updateVariant(index, 'name', e.target.value)} className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="1 Bulan" />
                      <input type="number" value={variant.duration || ''} onChange={(e) => updateVariant(index, 'duration', parseInt(e.target.value) || 0)} className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="Bln" />
                      <input type="number" value={variant.price || ''} onChange={(e) => updateVariant(index, 'price', parseInt(e.target.value) || 0)} className="w-32 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="Harga" />
                      {formData.variants.length > 1 && (
                        <button onClick={() => removeVariant(index)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Price for digital */}
            {formData.type === 'digital' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Harga (Rp)</label>
                <input type="number" value={formData.variants[0]?.price || ''} onChange={(e) => { const updated = [...formData.variants]; updated[0] = { name: 'Digital', duration: 0, price: parseInt(e.target.value) || 0 }; setFormData({ ...formData, variants: updated }) }} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="50000" />
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button onClick={handleSave} className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
                <Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}
              </button>
              <button onClick={resetForm} className="px-5 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              {type === 'premium' ? <Package className="w-8 h-8 text-gray-400" /> : <Monitor className="w-8 h-8 text-gray-400" />}
            </div>
            <p className="text-base font-medium text-gray-700">Belum Ada {type === 'premium' ? 'Aplikasi Premium' : 'Produk Digital'}</p>
            <p className="text-sm text-gray-400 mt-1">Tambahkan produk baru untuk memulai</p>
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-lg border border-gray-200 flex items-center justify-center shrink-0 overflow-hidden bg-gray-50">
                {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" /> : (product.type === 'digital' ? <Monitor className="w-6 h-6 text-gray-400" /> : <Package className="w-6 h-6 text-gray-400" />)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-medium text-gray-900 truncate">{product.name}</p>
                  <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${product.type === 'digital' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                    {product.type === 'digital' ? 'Digital' : 'Premium'}
                  </span>
                  {product.badges?.map((pb: any) => (<span key={pb.badge.id} className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium text-white" style={{ background: pb.badge.color }}>{pb.badge.icon} {pb.badge.name}</span>))}
                </div>
                <p className="text-xs text-gray-500 mt-0.5">{product.category?.name || 'Tanpa kategori'} &middot; {product.variants?.length || 0} varian</p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button onClick={() => handleEdit(product)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors" title="Edit"><Pencil className="w-4 h-4 text-gray-500" /></button>
                <button onClick={() => handleDelete(product.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors" title="Hapus"><Trash2 className="w-4 h-4 text-red-400" /></button>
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
  const [statusFilter, setStatusFilter] = useState<string>('all')

  useEffect(() => { fetchOrders(); }, [])

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/orders/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
      await fetchOrders()
    } catch (error) {
      console.error('Failed to update order:', error)
    }
  }

  const getProductType = (productId: string) => {
    const product = products.find((p) => p.id === productId)
    return product?.type || 'premium'
  }

  const filteredOrders = statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter)

  const statusOptions = [
    { value: 'all', label: 'Semua' },
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Diproses' },
    { value: 'success', label: 'Sukses' },
    { value: 'cancelled', label: 'Dibatalkan' },
  ]

  return (
    <div>
      {/* Status filter */}
      <div className="flex flex-wrap gap-2 mb-5">
        {statusOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setStatusFilter(opt.value)}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-all ${
              statusFilter === opt.value ? 'bg-[#1a1a2e] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <ShoppingCart className="w-8 h-8 text-gray-400" />
            </div>
            <p className="text-base font-medium text-gray-700">Belum Ada Pesanan</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const productType = getProductType(order.productId)
            return (
              <div key={order.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono bg-gray-100 text-gray-700">{order.transactionCode}</span>
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                        order.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                        order.status === 'success' ? 'bg-green-100 text-green-700' :
                        order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {order.status === 'pending' ? '⏳ Pending' :
                         order.status === 'processing' ? '🔄 Diproses' :
                         order.status === 'success' ? '✅ Sukses' :
                         order.status === 'cancelled' ? '❌ Dibatalkan' : order.status}
                      </span>
                      <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-medium ${productType === 'digital' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                        {productType === 'digital' ? 'Digital' : 'Premium'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm">
                      <div className="flex items-center gap-2">
                        <Package className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate text-gray-700">{order.product?.name || 'Produk tidak ditemukan'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Tags className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="text-gray-700">{order.variant?.name || '-'} &middot; {order.variant ? formatPrice(order.variant.price) : '-'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="text-gray-700">{order.customerName}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="text-gray-700">{order.customerPhone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="text-gray-700">{order.paymentMethod}</span>
                      </div>
                    </div>

                    {/* Account info for premium success orders */}
                    {productType === 'premium' && order.status === 'success' && order.accountEmail && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm font-medium text-green-700 flex items-center gap-1.5">
                          <KeyRound className="w-3.5 h-3.5" /> Akun Dikirim
                        </p>
                        <div className="mt-1.5 space-y-1 text-xs text-green-600">
                          <p><span className="font-medium">Email:</span> {order.accountEmail}</p>
                          <p><span className="font-medium">Password:</span> {order.accountPassword}</p>
                          {order.accountInfo && <p><span className="font-medium">Info:</span> {order.accountInfo}</p>}
                        </div>
                      </div>
                    )}

                    {/* Download info for digital success orders */}
                    {productType === 'digital' && order.status === 'success' && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm font-medium text-green-700 flex items-center gap-1.5">
                          <CheckCircle className="w-3.5 h-3.5" /> Link download aktif
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="flex flex-col gap-2 shrink-0">
                    {order.status === 'pending' && (
                      <>
                        <button onClick={() => handleUpdateStatus(order.id, 'processing')} className="px-3 py-2 text-xs font-medium bg-[#1a1a2e] text-white rounded-lg hover:bg-[#2a2a4e] transition-colors whitespace-nowrap">Proses</button>
                        <button onClick={() => handleUpdateStatus(order.id, 'cancelled')} className="px-3 py-2 text-xs font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap">Batal</button>
                      </>
                    )}
                    {order.status === 'processing' && (
                      <>
                        <button onClick={() => handleUpdateStatus(order.id, 'success')} className="px-3 py-2 text-xs font-medium bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap">ACC / Sukses</button>
                        <button onClick={() => handleUpdateStatus(order.id, 'cancelled')} className="px-3 py-2 text-xs font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors whitespace-nowrap">Batal</button>
                      </>
                    )}
                    {order.status === 'success' && (
                      <div className="px-3 py-2 text-xs font-medium bg-green-50 text-green-700 rounded-lg flex items-center gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5" /> Selesai
                      </div>
                    )}
                    {order.status === 'cancelled' && (
                      <div className="px-3 py-2 text-xs font-medium bg-red-50 text-red-600 rounded-lg flex items-center gap-1.5">
                        <X className="w-3.5 h-3.5" /> Dibatalkan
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

// ============= CATEGORIES TAB =============
function CategoriesTab() {
  const { categories, fetchCategories } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: '', icon: '' })

  useEffect(() => { fetchCategories() }, [])

  const resetForm = () => { setFormData({ name: '', icon: '' }); setEditingId(null); setShowForm(false) }

  const handleEdit = (cat: any) => {
    setFormData({ name: cat.name, icon: cat.icon || '' })
    setEditingId(cat.id); setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.name) return
    try {
      const url = editingId ? `/api/categories/${editingId}` : '/api/categories'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name, icon: formData.icon || null }),
      })
      if (res.ok) { await fetchCategories(); resetForm() }
    } catch (error) { console.error('Failed to save category:', error) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus kategori ini?')) return
    try { await fetch(`/api/categories/${id}`, { method: 'DELETE' }); await fetchCategories() } catch (error) { console.error('Failed to delete category:', error) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">{categories.length} kategori</p>
        <button onClick={() => { resetForm(); setShowForm(true) }} className="inline-flex items-center gap-2 px-4 py-2 bg-[#1a1a2e] text-white text-sm font-medium rounded-lg hover:bg-[#2a2a4e] transition-colors">
          <Plus className="w-4 h-4" /> Tambah Kategori
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">{editingId ? 'Edit Kategori' : 'Tambah Kategori'}</h3>
            <button onClick={resetForm} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
          </div>
          <div className="flex gap-3 items-end">
            <div className="w-20">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Icon</label>
              <input type="text" value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="📱" />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Kategori *</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="Streaming" />
            </div>
            <button onClick={handleSave} className="px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1.5"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button>
            <button onClick={resetForm} className="px-5 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {categories.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3"><Tags className="w-8 h-8 text-gray-400" /></div>
            <p className="text-base font-medium text-gray-700">Belum Ada Kategori</p>
          </div>
        ) : (
          categories.map((cat) => (
            <div key={cat.id} className="bg-white rounded-xl border border-gray-200 p-4 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                <span className="text-xl">{cat.icon || '📁'}</span>
                <span className="font-medium text-gray-900">{cat.name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={() => handleEdit(cat)} className="p-2 hover:bg-gray-100 rounded-lg transition-colors"><Pencil className="w-4 h-4 text-gray-500" /></button>
                <button onClick={() => handleDelete(cat.id)} className="p-2 hover:bg-red-50 rounded-lg transition-colors"><Trash2 className="w-4 h-4 text-red-400" /></button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ============= BADGES TAB =============
function BadgesTab() {
  const { badges, fetchBadges } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ name: '', icon: '', color: '#FF6B6B' })

  useEffect(() => { fetchBadges() }, [])

  const resetForm = () => { setFormData({ name: '', icon: '', color: '#FF6B6B' }); setEditingId(null); setShowForm(false) }

  const handleEdit = (badge: any) => {
    setFormData({ name: badge.name, icon: badge.icon || '', color: badge.color })
    setEditingId(badge.id); setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.name) return
    try {
      const url = editingId ? `/api/badges/${editingId}` : '/api/badges'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.name, icon: formData.icon || null, color: formData.color }),
      })
      if (res.ok) { await fetchBadges(); resetForm() }
    } catch (error) { console.error('Failed to save badge:', error) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus badge ini?')) return
    try { await fetch(`/api/badges/${id}`, { method: 'DELETE' }); await fetchBadges() } catch (error) { console.error('Failed to delete badge:', error) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">{badges.length} badge</p>
        <button onClick={() => { resetForm(); setShowForm(true) }} className="inline-flex items-center gap-2 px-4 py-2 bg-[#1a1a2e] text-white text-sm font-medium rounded-lg hover:bg-[#2a2a4e] transition-colors">
          <Plus className="w-4 h-4" /> Tambah Badge
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">{editingId ? 'Edit Badge' : 'Tambah Badge'}</h3>
            <button onClick={resetForm} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
          </div>
          <div className="flex gap-3 items-end flex-wrap">
            <div className="w-20">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Icon</label>
              <input type="text" value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm text-center focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="🔥" />
            </div>
            <div className="flex-1 min-w-[160px]">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Badge *</label>
              <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="Hot Deal" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Warna</label>
              <input type="color" value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} className="w-10 h-10 border border-gray-300 rounded-lg cursor-pointer" />
            </div>
            <button onClick={handleSave} className="px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1.5"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button>
            <button onClick={resetForm} className="px-5 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {badges.length === 0 ? (
          <div className="col-span-full bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3"><Award className="w-8 h-8 text-gray-400" /></div>
            <p className="text-base font-medium text-gray-700">Belum Ada Badge</p>
          </div>
        ) : (
          badges.map((badge) => (
            <div key={badge.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm relative group">
              <button onClick={() => handleEdit(badge)} className="absolute top-2 right-8 p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-100 rounded transition-all"><Pencil className="w-3.5 h-3.5 text-gray-400" /></button>
              <button onClick={() => handleDelete(badge.id)} className="absolute top-2 right-2 p-1 opacity-0 group-hover:opacity-100 hover:bg-red-50 rounded transition-all"><Trash2 className="w-3.5 h-3.5 text-red-400" /></button>
              <div className="flex items-center gap-2 mb-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-white" style={{ background: badge.color }}>{badge.icon} {badge.name}</span>
              </div>
              <div className="w-8 h-8 rounded-lg" style={{ background: badge.color }} />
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
    type: 'ewallet' as 'qris' | 'ewallet' | 'bank', name: '', icon: '',
    accountNo: '', accountName: '', imageUrl: '', color: '#6CB4EE', enabled: true,
  })
  // QRIS-specific state
  const [qrisMode, setQrisMode] = useState<'static' | 'dynamic'>('static')
  const [qrisString, setQrisString] = useState('')
  const [qrisImageUrl, setQrisImageUrl] = useState('')
  const [qrisValidation, setQrisValidation] = useState<{ valid: boolean; merchantName: string | null; mode: string } | null>(null)
  const [isValidating, setIsValidating] = useState(false)
  const [isSavingQris, setIsSavingQris] = useState(false)
  const [qrisSaved, setQrisSaved] = useState(false)

  useEffect(() => { fetchPaymentMethods() }, [])

  // Sync QRIS state from payment method data
  useEffect(() => {
    const qrisMethod = paymentMethods.find((m) => m.type === 'qris')
    if (qrisMethod) {
      setQrisMode((qrisMethod.qrisMode as 'static' | 'dynamic') || 'static')
      setQrisString(qrisMethod.qrisString || '')
      setQrisImageUrl(qrisMethod.imageUrl || '')
    }
  }, [paymentMethods])

  const resetForm = () => {
    setFormData({ type: activeSection, name: '', icon: '', accountNo: '', accountName: '', imageUrl: '', color: '#6CB4EE', enabled: true })
    setEditingId(null); setShowForm(false)
  }

  const handleEdit = (method: any) => {
    setFormData({ type: method.type, name: method.name, icon: method.icon || '', accountNo: method.accountNo || '', accountName: method.accountName || '', imageUrl: method.imageUrl || '', color: method.color || '#6CB4EE', enabled: method.enabled })
    setEditingId(method.id); setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.name) return
    try {
      const url = editingId ? `/api/payment-methods/${editingId}` : '/api/payment-methods'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: formData.type, name: formData.name, icon: formData.icon || null, accountNo: formData.accountNo || null, accountName: formData.accountName || null, imageUrl: formData.imageUrl || null, color: formData.color || null, enabled: formData.enabled }),
      })
      if (res.ok) { await fetchPaymentMethods(); resetForm() }
    } catch (error) { console.error('Failed to save payment method:', error) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus metode pembayaran ini?')) return
    try { await fetch(`/api/payment-methods/${id}`, { method: 'DELETE' }); await fetchPaymentMethods() } catch (error) { console.error('Failed to delete payment method:', error) }
  }

  const toggleEnabled = async (method: any) => {
    try {
      await fetch(`/api/payment-methods/${method.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: !method.enabled }) })
      await fetchPaymentMethods()
    } catch (error) { console.error('Failed to toggle payment method:', error) }
  }

  const validateQrisString = async () => {
    if (!qrisString.trim()) return
    setIsValidating(true)
    setQrisValidation(null)
    try {
      const res = await fetch('/api/qris/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ qrisString: qrisString.trim() }),
      })
      const data = await res.json()
      setQrisValidation(data)
    } catch (error) {
      console.error('Failed to validate QRIS:', error)
      setQrisValidation({ valid: false, merchantName: null, mode: 'Error' })
    } finally {
      setIsValidating(false)
    }
  }

  const saveQrisSettings = async () => {
    const qrisMethod = paymentMethods.find((m) => m.type === 'qris')
    if (!qrisMethod) return
    setIsSavingQris(true)
    try {
      await fetch(`/api/payment-methods/${qrisMethod.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          qrisMode,
          qrisString: qrisString.trim() || null,
          imageUrl: qrisImageUrl.trim() || null,
        }),
      })
      await fetchPaymentMethods()
      setQrisSaved(true)
      setTimeout(() => setQrisSaved(false), 3000)
    } catch (error) {
      console.error('Failed to save QRIS settings:', error)
    } finally {
      setIsSavingQris(false)
    }
  }

  const filteredMethods = paymentMethods.filter((m) => m.type === activeSection)
  const qrisMethod = paymentMethods.find((m) => m.type === 'qris')

  return (
    <div>
      {/* Section tabs - Neubrutalism style */}
      <div className="flex gap-2 mb-5">
        {[{ id: 'qris' as const, label: 'QRIS', Icon: QrCode }, { id: 'ewallet' as const, label: 'E-Wallet', Icon: Smartphone }, { id: 'bank' as const, label: 'Bank Transfer', Icon: Building2 }].map((tab) => (
          <button key={tab.id} onClick={() => { setActiveSection(tab.id); resetForm() }} className={`px-4 py-2.5 text-sm font-black flex items-center gap-1.5 transition-all ${
            activeSection === tab.id
              ? 'bg-[#1a1a1a] text-white border-3 border-[#1a1a1a] shadow-[3px_3px_0_0_#1a1a1a] -translate-x-0.5 -translate-y-0.5'
              : 'bg-white text-[#1a1a1a] border-3 border-[#1a1a1a] shadow-[2px_2px_0_0_#1a1a1a] hover:shadow-[3px_3px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5'
          }`}>
            <tab.Icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {activeSection === 'qris' && (
        <div className="space-y-4">
          {/* QRIS Status Card */}
          <div className="bg-white border-3 border-[#1a1a1a] rounded-xl shadow-[5px_5px_0_0_#1a1a1a] overflow-hidden">
            <div className="flex items-center justify-between p-5 bg-neu-green/20 border-b-3 border-[#1a1a1a]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-neu-green border-3 border-[#1a1a1a] rounded-xl flex items-center justify-center shadow-[2px_2px_0_0_#1a1a1a]">
                  <QrCode className="w-6 h-6 text-[#1a1a1a]" />
                </div>
                <div>
                  <h3 className="font-black text-[#1a1a1a]">Pembayaran QRIS</h3>
                  <p className="text-xs font-bold text-gray-500">Scan QR untuk pembayaran</p>
                </div>
              </div>
              {qrisMethod && (
                <button
                  onClick={() => toggleEnabled(qrisMethod)}
                  className={`px-4 py-2 text-xs font-black border-3 border-[#1a1a1a] rounded-lg shadow-[2px_2px_0_0_#1a1a1a] transition-all ${
                    qrisMethod.enabled
                      ? 'bg-neu-green text-[#1a1a1a] hover:shadow-[3px_3px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {qrisMethod.enabled ? '✅ AKTIF' : 'NONAKTIF'}
                </button>
              )}
            </div>

            <div className="p-5 space-y-5">
              {/* QRIS Mode Selection */}
              <div>
                <label className="block text-sm font-black text-[#1a1a1a] mb-3 flex items-center gap-2">
                  <Settings className="w-4 h-4" /> Mode QRIS
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setQrisMode('static')}
                    className={`p-4 border-3 rounded-xl text-left transition-all ${
                      qrisMode === 'static'
                        ? 'border-[#1a1a1a] bg-neu-yellow shadow-[4px_4px_0_0_#1a1a1a] -translate-x-0.5 -translate-y-0.5'
                        : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a] hover:shadow-[3px_3px_0_0_#1a1a1a]'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-6 h-6 rounded-full border-2 border-[#1a1a1a] flex items-center justify-center ${qrisMode === 'static' ? 'bg-[#1a1a1a]' : 'bg-white'}`}>
                        {qrisMode === 'static' && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <span className="font-black text-sm text-[#1a1a1a]">Statis</span>
                    </div>
                    <p className="text-xs font-semibold text-gray-500 ml-8">Gambar QRIS tetap, nominal tidak otomatis</p>
                  </button>
                  <button
                    onClick={() => setQrisMode('dynamic')}
                    className={`p-4 border-3 rounded-xl text-left transition-all ${
                      qrisMode === 'dynamic'
                        ? 'border-[#1a1a1a] bg-neu-pink shadow-[4px_4px_0_0_#1a1a1a] -translate-x-0.5 -translate-y-0.5'
                        : 'border-[#1a1a1a] bg-white shadow-[2px_2px_0_0_#1a1a1a] hover:shadow-[3px_3px_0_0_#1a1a1a]'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className={`w-6 h-6 rounded-full border-2 border-[#1a1a1a] flex items-center justify-center ${qrisMode === 'dynamic' ? 'bg-[#1a1a1a]' : 'bg-white'}`}>
                        {qrisMode === 'dynamic' && <div className="w-2 h-2 bg-white rounded-full" />}
                      </div>
                      <span className="font-black text-sm text-[#1a1a1a]">Dinamis</span>
                    </div>
                    <p className="text-xs font-semibold text-gray-500 ml-8">QRIS string + nominal otomatis per transaksi</p>
                  </button>
                </div>
              </div>

              {/* QRIS String Input (for Dynamic mode) */}
              {qrisMode === 'dynamic' && (
                <div>
                  <label className="block text-sm font-black text-[#1a1a1a] mb-2 flex items-center gap-2">
                    <KeyRound className="w-4 h-4" /> QRIS String (EMV Payload)
                  </label>
                  <textarea
                    value={qrisString}
                    onChange={(e) => { setQrisString(e.target.value); setQrisValidation(null) }}
                    className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-mono shadow-[3px_3px_0_0_#1a1a1a] focus:shadow-[5px_5px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none min-h-[100px] resize-y"
                    placeholder="00020101021126670016COM.NOBUBANK...."
                  />
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={validateQrisString}
                      disabled={!qrisString.trim() || isValidating}
                      className={`px-4 py-2 text-xs font-black border-3 border-[#1a1a1a] rounded-lg flex items-center gap-1.5 transition-all ${
                        !qrisString.trim() || isValidating
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-neu-blue text-[#1a1a1a] shadow-[2px_2px_0_0_#1a1a1a] hover:shadow-[3px_3px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5'
                      }`}
                    >
                      {isValidating ? (
                        <><div className="w-3 h-3 border-2 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" /> Validasi...</>
                      ) : (
                        <><CheckCircle className="w-3.5 h-3.5" /> Validasi QRIS</>
                      )}
                    </button>
                    {qrisValidation && (
                      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border-2 font-bold text-xs ${
                        qrisValidation.valid
                          ? 'bg-neu-green/30 border-[#1a1a1a] text-[#1a1a1a]'
                          : 'bg-neu-red/30 border-[#1a1a1a] text-[#1a1a1a]'
                      }`}>
                        {qrisValidation.valid ? (
                          <>
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>✅ Valid! {qrisValidation.merchantName && `Merchant: ${qrisValidation.merchantName}`} ({qrisValidation.mode})</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="w-3.5 h-3.5" />
                            <span>❌ QRIS string tidak valid</span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-gray-400 mt-2 flex items-start gap-1.5">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    Masukkan QRIS string (EMV QR payload) yang didapat dari provider QRIS Anda. Sistem akan otomatis menyesuaikan nominal per transaksi.
                  </p>
                </div>
              )}

              {/* Static QRIS Image (for Static mode / fallback) */}
              <div>
                <label className="block text-sm font-black text-[#1a1a1a] mb-2 flex items-center gap-2">
                  <Upload className="w-4 h-4" /> {qrisMode === 'static' ? 'Gambar QRIS' : 'Gambar QRIS Fallback (Opsional)'}
                </label>
                <input
                  type="text"
                  value={qrisImageUrl}
                  onChange={(e) => setQrisImageUrl(e.target.value)}
                  className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[3px_3px_0_0_#1a1a1a] focus:shadow-[5px_5px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none"
                  placeholder="https://example.com/qris.png"
                />
                <div className="flex items-start gap-2 mt-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 border-3 border-[#1a1a1a] rounded-lg text-xs font-bold cursor-pointer hover:bg-neu-yellow/20 shadow-[2px_2px_0_0_#1a1a1a] shrink-0">
                    <Upload className="w-3.5 h-3.5" /> Upload
                    <input type="file" accept="image/*" className="hidden" onChange={async (e) => {
                      const file = e.target.files?.[0]
                      if (!file) return
                      const uploadForm = new FormData()
                      uploadForm.append('file', file)
                      try {
                        const res = await fetch('/api/upload', { method: 'POST', body: uploadForm })
                        if (res.ok) {
                          const data = await res.json()
                          setQrisImageUrl(data.url)
                        }
                      } catch (error) { console.error('Upload error:', error) }
                      e.target.value = ''
                    }} />
                  </label>
                  {qrisImageUrl && (
                    <button onClick={() => setQrisImageUrl('')} className="text-xs font-bold text-neu-red hover:underline">Hapus gambar</button>
                  )}
                </div>
                {qrisImageUrl && (
                  <div className="mt-3 text-center">
                    <img src={qrisImageUrl} alt="QRIS" className="w-40 mx-auto border-3 border-[#1a1a1a] rounded-lg shadow-[3px_3px_0_0_#1a1a1a]" />
                  </div>
                )}
                {!qrisImageUrl && qrisMode === 'static' && (
                  <div className="mt-3 bg-neu-cream border-3 border-dashed border-[#1a1a1a] rounded-xl p-8 text-center">
                    <QrCode className="w-12 h-12 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm font-bold text-gray-500">Belum ada gambar QRIS</p>
                  </div>
                )}
              </div>

              {/* Save QRIS Settings */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={saveQrisSettings}
                  disabled={isSavingQris}
                  className={`px-6 py-3 text-sm font-black border-3 border-[#1a1a1a] rounded-xl flex items-center gap-2 transition-all ${
                    isSavingQris
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-neu-green text-[#1a1a1a] shadow-[4px_4px_0_0_#1a1a1a] hover:shadow-[5px_5px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5'
                  }`}
                >
                  {isSavingQris ? (
                    <><div className="w-4 h-4 border-2 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" /> Menyimpan...</>
                  ) : (
                    <><Save className="w-4 h-4" /> Simpan Pengaturan QRIS</>
                  )}
                </button>
                {qrisSaved && (
                  <span className="text-sm font-black text-neu-green flex items-center gap-1">
                    <CheckCircle className="w-4 h-4" /> Tersimpan!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* QRIS Info Box */}
          <div className="bg-neu-blue/10 border-3 border-neu-blue rounded-xl p-5 shadow-[3px_3px_0_0_#1a1a1a]">
            <h4 className="font-black text-sm text-neu-blue flex items-center gap-2 mb-2">
              <Info className="w-4 h-4" /> Cara Kerja QRIS Dinamis
            </h4>
            <div className="space-y-2 text-xs font-semibold text-gray-600">
              <p className="flex items-start gap-2"><span className="font-black text-neu-blue">1.</span> Masukkan QRIS String (EMV payload) dari provider QRIS Anda</p>
              <p className="flex items-start gap-2"><span className="font-black text-neu-blue">2.</span> Klik &quot;Validasi QRIS&quot; untuk memastikan string valid</p>
              <p className="flex items-start gap-2"><span className="font-black text-neu-blue">3.</span> Simpan pengaturan - sistem akan otomatis generate QR dengan nominal yang sesuai setiap transaksi</p>
              <p className="flex items-start gap-2"><span className="font-black text-neu-blue">4.</span> Saat user checkout dan pilih QRIS, QR yang ditampilkan sudah sesuai harga produk</p>
            </div>
          </div>
        </div>
      )}

      {(activeSection === 'ewallet' || activeSection === 'bank') && (
        <div>
          <div className="flex items-center justify-between mb-5">
            <p className="text-sm font-bold text-gray-500">{filteredMethods.length} {activeSection === 'ewallet' ? 'e-wallet' : 'bank'}</p>
            <button onClick={() => { resetForm(); setFormData({ ...formData, type: activeSection }); setShowForm(true) }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1a1a1a] text-white text-sm font-black border-3 border-[#1a1a1a] shadow-[3px_3px_0_0_#1a1a1a] hover:shadow-[4px_4px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all">
              <Plus className="w-4 h-4" /> Tambah {activeSection === 'ewallet' ? 'E-Wallet' : 'Bank'}
            </button>
          </div>

          {showForm && (
            <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-6 mb-6 shadow-[5px_5px_0_0_#1a1a1a]">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-black text-[#1a1a1a]">{editingId ? 'Edit' : 'Tambah'} {activeSection === 'ewallet' ? 'E-Wallet' : 'Bank'}</h3>
                <button onClick={resetForm} className="p-1 hover:bg-neu-red/20 rounded-lg border-2 border-[#1a1a1a]"><X className="w-5 h-5 text-[#1a1a1a]" /></button>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-black text-[#1a1a1a] mb-1.5">Nama *</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[2px_2px_0_0_#1a1a1a] focus:shadow-[4px_4px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none" placeholder={activeSection === 'ewallet' ? 'DANA' : 'BCA'} />
                  </div>
                  <div className="flex gap-3">
                    <div className="w-16">
                      <label className="block text-sm font-black text-[#1a1a1a] mb-1.5">Icon</label>
                      <input type="text" value={formData.icon} onChange={(e) => setFormData({ ...formData, icon: e.target.value })} className="w-full px-3 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm text-center shadow-[2px_2px_0_0_#1a1a1a] outline-none" placeholder="💙" />
                    </div>
                    <div className="flex-1">
                      <label className="block text-sm font-black text-[#1a1a1a] mb-1.5">Warna</label>
                      <input type="color" value={formData.color} onChange={(e) => setFormData({ ...formData, color: e.target.value })} className="w-full h-[42px] border-3 border-[#1a1a1a] rounded-xl cursor-pointer shadow-[2px_2px_0_0_#1a1a1a]" />
                    </div>
                  </div>
                </div>
                {activeSection === 'ewallet' && (
                  <div>
                    <label className="block text-sm font-black text-[#1a1a1a] mb-1.5">Nomor E-Wallet</label>
                    <input type="text" value={formData.accountNo} onChange={(e) => setFormData({ ...formData, accountNo: e.target.value })} className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[2px_2px_0_0_#1a1a1a] focus:shadow-[4px_4px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none" placeholder="08xxxxxxxxxx" />
                  </div>
                )}
                {activeSection === 'bank' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-black text-[#1a1a1a] mb-1.5">Nomor Rekening</label>
                      <input type="text" value={formData.accountNo} onChange={(e) => setFormData({ ...formData, accountNo: e.target.value })} className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[2px_2px_0_0_#1a1a1a] focus:shadow-[4px_4px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none" placeholder="1234567890" />
                    </div>
                    <div>
                      <label className="block text-sm font-black text-[#1a1a1a] mb-1.5">Nama Pemilik Rekening</label>
                      <input type="text" value={formData.accountName} onChange={(e) => setFormData({ ...formData, accountName: e.target.value })} className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[2px_2px_0_0_#1a1a1a] focus:shadow-[4px_4px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none" placeholder="John Doe" />
                    </div>
                  </div>
                )}
                <div className="flex gap-3 pt-2">
                  <button onClick={handleSave} className="px-5 py-2.5 bg-neu-green text-[#1a1a1a] text-sm font-black border-3 border-[#1a1a1a] rounded-xl shadow-[3px_3px_0_0_#1a1a1a] hover:shadow-[4px_4px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all flex items-center gap-1.5"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button>
                  <button onClick={resetForm} className="px-5 py-2.5 bg-white border-3 border-[#1a1a1a] text-[#1a1a1a] text-sm font-black rounded-xl shadow-[2px_2px_0_0_#1a1a1a] hover:shadow-[3px_3px_0_0_#1a1a1a] transition-all">Batal</button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {filteredMethods.length === 0 ? (
              <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-12 text-center shadow-[5px_5px_0_0_#1a1a1a]">
                <div className="w-16 h-16 bg-neu-yellow border-3 border-[#1a1a1a] rounded-full flex items-center justify-center mx-auto mb-3 shadow-[2px_2px_0_0_#1a1a1a]">{activeSection === 'ewallet' ? <Smartphone className="w-8 h-8 text-[#1a1a1a]" /> : <Building2 className="w-8 h-8 text-[#1a1a1a]" />}</div>
                <p className="text-base font-black text-[#1a1a1a]">Belum Ada {activeSection === 'ewallet' ? 'E-Wallet' : 'Bank'}</p>
              </div>
            ) : (
              filteredMethods.map((method) => (
                <div key={method.id} className="bg-white border-3 border-[#1a1a1a] rounded-xl p-4 flex items-center justify-between shadow-[3px_3px_0_0_#1a1a1a] hover:shadow-[4px_4px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl border-2 border-[#1a1a1a] flex items-center justify-center text-lg shadow-[2px_2px_0_0_#1a1a1a]" style={{ background: method.color || '#f5f0e8' }}>{method.icon || (method.type === 'ewallet' ? '📱' : '🏦')}</div>
                    <div>
                      <p className="font-black text-[#1a1a1a]">{method.name}</p>
                      {method.type === 'ewallet' && method.accountNo && <p className="text-xs font-semibold text-gray-500">{method.accountNo}</p>}
                      {method.type === 'bank' && <p className="text-xs font-semibold text-gray-500">{method.accountNo}{method.accountName ? ` a/n ${method.accountName}` : ''}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => toggleEnabled(method)} title={method.enabled ? 'Nonaktifkan' : 'Aktifkan'}>
                      {method.enabled ? <ToggleRight className="w-8 h-8 text-neu-green" /> : <ToggleLeft className="w-8 h-8 text-gray-300" />}
                    </button>
                    <button onClick={() => handleEdit(method)} className="p-2 hover:bg-neu-yellow/20 rounded-lg border-2 border-transparent hover:border-[#1a1a1a]"><Pencil className="w-4 h-4 text-[#1a1a1a]" /></button>
                    <button onClick={() => handleDelete(method.id)} className="p-2 hover:bg-neu-red/20 rounded-lg border-2 border-transparent hover:border-[#1a1a1a]"><Trash2 className="w-4 h-4 text-neu-red" /></button>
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

// ============= BANNERS TAB =============
function BannersTab() {
  const { banners, fetchBanners } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [formData, setFormData] = useState({ imageUrl: '', title: '', link: '', order: 0, enabled: true })

  useEffect(() => { fetchBanners() }, [])

  const resetForm = () => { setFormData({ imageUrl: '', title: '', link: '', order: 0, enabled: true }); setEditingId(null); setShowForm(false) }

  const handleEdit = (banner: any) => {
    setFormData({ imageUrl: banner.imageUrl, title: banner.title || '', link: banner.link || '', order: banner.order, enabled: banner.enabled })
    setEditingId(banner.id); setShowForm(true)
  }

  const handleSave = async () => {
    if (!formData.imageUrl) return
    try {
      const url = editingId ? `/api/banners/${editingId}` : '/api/banners'
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageUrl: formData.imageUrl, title: formData.title || null, link: formData.link || null, order: formData.order, enabled: formData.enabled }),
      })
      if (res.ok) { await fetchBanners(); resetForm() }
    } catch (error) { console.error('Failed to save banner:', error) }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus banner ini?')) return
    try { await fetch(`/api/banners/${id}`, { method: 'DELETE' }); await fetchBanners() } catch (error) { console.error('Failed to delete banner:', error) }
  }

  const toggleEnabled = async (banner: any) => {
    try {
      await fetch(`/api/banners/${banner.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: !banner.enabled }) })
      await fetchBanners()
    } catch (error) { console.error('Failed to toggle banner:', error) }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">{banners.length} banner</p>
        <button onClick={() => { resetForm(); setShowForm(true) }} className="inline-flex items-center gap-2 px-4 py-2 bg-[#1a1a2e] text-white text-sm font-medium rounded-lg hover:bg-[#2a2a4e] transition-colors">
          <Plus className="w-4 h-4" /> Tambah Banner
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">{editingId ? 'Edit Banner' : 'Tambah Banner'}</h3>
            <button onClick={resetForm} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Gambar Banner *</label>
              <div className="flex gap-3 items-start">
                <div className="flex-1"><input type="text" value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="https://example.com/banner.png" /></div>
                <label className="inline-flex items-center gap-1.5 px-3 py-2.5 border border-gray-300 rounded-lg text-sm cursor-pointer hover:bg-gray-50 shrink-0">
                  <Upload className="w-4 h-4" /> Upload
                  <input type="file" accept="image/*" className="hidden" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; const uploadForm = new FormData(); uploadForm.append('file', file); try { const res = await fetch('/api/upload', { method: 'POST', body: uploadForm }); if (res.ok) { const data = await res.json(); setFormData({ ...formData, imageUrl: data.url }) } else { alert('Gagal upload') } } catch (error) { console.error('Upload error:', error) } e.target.value = '' }} />
                </label>
              </div>
              {formData.imageUrl && (
                <div className="mt-3">
                  <img src={formData.imageUrl} alt="Preview" className="w-full max-h-32 object-cover rounded-lg border border-gray-200" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                  <button onClick={() => setFormData({ ...formData, imageUrl: '' })} className="text-xs text-red-500 hover:underline mt-1">Hapus gambar</button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Judul (opsional)</label>
                <input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="PROMO BESAR!" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Link (opsional)</label>
                <input type="text" value={formData.link} onChange={(e) => setFormData({ ...formData, link: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="https://example.com" />
              </div>
            </div>
            <div className="w-32">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Urutan</label>
              <input type="number" value={formData.order} onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" min={0} />
            </div>
            <div className="flex gap-3">
              <button onClick={handleSave} className="px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1.5"><Save className="w-4 h-4" />{editingId ? 'Update' : 'Simpan'}</button>
              <button onClick={resetForm} className="px-5 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {banners.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3"><ImagePlus className="w-8 h-8 text-gray-400" /></div>
            <p className="text-base font-medium text-gray-700">Belum Ada Banner</p>
          </div>
        ) : (
          banners.map((banner) => (
            <div key={banner.id} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <div className="flex items-start gap-4">
                <div className="w-24 h-14 rounded-lg border border-gray-200 overflow-hidden shrink-0 bg-gray-50">
                  <img src={banner.imageUrl} alt={banner.title || 'Banner'} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-gray-900 truncate">{banner.title || 'Tanpa judul'}</p>
                    {!banner.enabled && <span className="text-xs px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Nonaktif</span>}
                  </div>
                  {banner.link && <p className="text-xs text-gray-400 truncate mt-0.5">🔗 {banner.link}</p>}
                  <p className="text-xs text-gray-400 mt-0.5">Urutan: {banner.order}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => toggleEnabled(banner)} title={banner.enabled ? 'Nonaktifkan' : 'Aktifkan'}>
                    {banner.enabled ? <ToggleRight className="w-8 h-8 text-green-500" /> : <ToggleLeft className="w-8 h-8 text-gray-300" />}
                  </button>
                  <button onClick={() => handleEdit(banner)} className="p-2 hover:bg-gray-100 rounded-lg"><Pencil className="w-4 h-4 text-gray-500" /></button>
                  <button onClick={() => handleDelete(banner.id)} className="p-2 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4 text-red-400" /></button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

// ============= THEME TAB =============
function ThemeTab() {
  const { settings, fetchSettings } = useStore()
  const [formData, setFormData] = useState({
    themeMode: 'light', themePrimaryColor: '#FFE156', themeBackgroundColor: '#FFF8E7', themeAccentColor: '#FF6B9D',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setFormData({
      themeMode: settings.themeMode || 'light', themePrimaryColor: settings.themePrimaryColor || '#FFE156',
      themeBackgroundColor: settings.themeBackgroundColor || '#FFF8E7', themeAccentColor: settings.themeAccentColor || '#FF6B9D',
    })
  }, [settings])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formData) })
      if (res.ok) { await fetchSettings(); setSaved(true); setTimeout(() => setSaved(false), 2000) }
    } catch (error) { console.error('Failed to save theme:', error) }
    finally { setIsSaving(false) }
  }

  const previewStyle = {
    background: formData.themeMode === 'dark' ? '#1a1a2e' : formData.themeBackgroundColor,
    color: formData.themeMode === 'dark' ? '#e0e0e0' : '#1a1a1a',
    border: `2px solid ${formData.themeMode === 'dark' ? '#3a3a4e' : '#e0e0e0'}`,
  }

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Mode Tampilan</h3>
        <div className="grid grid-cols-2 gap-4">
          <button onClick={() => setFormData({ ...formData, themeMode: 'light' })} className={`p-4 rounded-xl border-2 text-center transition-all ${formData.themeMode === 'light' ? 'border-[#1a1a2e] bg-[#1a1a2e]/5' : 'border-gray-200 hover:border-gray-300'}`}>
            <Sun className="w-8 h-8 mx-auto mb-2 text-amber-500" />
            <p className="font-medium text-sm">Mode Siang</p>
            <p className="text-xs text-gray-500 mt-1">Tampilan terang</p>
          </button>
          <button onClick={() => setFormData({ ...formData, themeMode: 'dark' })} className={`p-4 rounded-xl border-2 text-center transition-all ${formData.themeMode === 'dark' ? 'border-[#1a1a2e] bg-[#1a1a2e]/5' : 'border-gray-200 hover:border-gray-300'}`}>
            <Moon className="w-8 h-8 mx-auto mb-2 text-purple-500" />
            <p className="font-medium text-sm">Mode Malam</p>
            <p className="text-xs text-gray-500 mt-1">Tampilan gelap</p>
          </button>
        </div>
      </div>

      {/* Color Settings */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Kustomisasi Warna</h3>
        <div className="space-y-5">
          {[
            { key: 'themePrimaryColor' as const, label: 'Warna Utama (Primary)', desc: 'Digunakan untuk tombol utama, tab aktif, dan marquee', presets: ['#FFE156', '#FF6B9D', '#7CFF7C', '#6CB4EE', '#FFB347', '#C89EFF'] },
            { key: 'themeBackgroundColor' as const, label: 'Warna Background', desc: 'Warna latar belakang website', presets: ['#FFF8E7', '#FEF9EF', '#F0F4F8', '#E8F5E9', '#FDE2E4', '#EDE7F6'] },
            { key: 'themeAccentColor' as const, label: 'Warna Aksen', desc: 'Digunakan untuk tombol checkout dan elemen aksen', presets: ['#FF6B9D', '#FF6B6B', '#6CB4EE', '#7CFF7C', '#FFB347', '#C89EFF'] },
          ].map((item) => (
            <div key={item.key}>
              <label className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <div className="w-4 h-4 rounded-full border border-gray-200" style={{ background: formData[item.key] }} />
                {item.label}
              </label>
              <div className="flex gap-3 items-center">
                <input type="color" value={formData[item.key]} onChange={(e) => setFormData({ ...formData, [item.key]: e.target.value })} className="w-10 h-10 border border-gray-300 rounded-lg cursor-pointer shrink-0" />
                <input type="text" value={formData[item.key]} onChange={(e) => setFormData({ ...formData, [item.key]: e.target.value })} className="flex-1 px-3 py-2.5 border border-gray-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" />
                <div className="flex gap-1 shrink-0">
                  {item.presets.map((c) => (
                    <button key={c} onClick={() => setFormData({ ...formData, [item.key]: c })} className="w-7 h-7 rounded-lg border border-gray-200 hover:scale-110 transition-transform" style={{ background: c }} />
                  ))}
                </div>
              </div>
              <p className="text-xs text-gray-400 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Preview Langsung</h3>
        <div className="rounded-xl p-4 transition-all duration-300" style={previewStyle}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xs" style={{ background: formData.themePrimaryColor, color: formData.themeMode === 'dark' ? '#1a1a1a' : '#1a1a1a' }}>DS</div>
            <div>
              <p className="font-bold text-sm">{settings.siteName || 'Digital Store'}</p>
              <p className="text-xs opacity-60">Premium App Store</p>
            </div>
          </div>
          <div className="flex gap-2 mb-3">
            <div className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: formData.themePrimaryColor, color: formData.themeMode === 'dark' ? '#1a1a1a' : '#1a1a1a' }}>Tombol Utama</div>
            <div className="px-3 py-1.5 rounded-lg text-xs font-bold text-white" style={{ background: formData.themeAccentColor }}>Checkout</div>
          </div>
          <div className="rounded-lg p-3 text-xs" style={{ background: formData.themeMode === 'dark' ? '#2a2a3e' : '#ffffff', border: `1px solid ${formData.themeMode === 'dark' ? '#3a3a4e' : '#e0e0e0'}` }}>Contoh kartu produk</div>
        </div>
      </div>

      {/* Save */}
      <button onClick={handleSave} disabled={isSaving} className={`px-6 py-3 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${saved ? 'bg-green-600 text-white' : isSaving ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-[#1a1a2e] text-white hover:bg-[#2a2a4e]'}`}>
        {saved ? <><CheckCircle className="w-4 h-4" /> Tema Tersimpan!</> : isSaving ? <><div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" /> Menyimpan...</> : <><Save className="w-4 h-4" /> Simpan Tema</>}
      </button>
    </div>
  )
}

// ============= SETTINGS TAB =============
function SettingsTab() {
  const { settings, fetchSettings } = useStore()
  const [formData, setFormData] = useState({
    siteName: '', whatsappNumber: '', socialInstagram: '', socialTwitter: '', socialFacebook: '', qrisImageUrl: '',
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setFormData({
      siteName: settings.siteName || '', whatsappNumber: settings.whatsappNumber || '',
      socialInstagram: settings.socialInstagram || '', socialTwitter: settings.socialTwitter || '',
      socialFacebook: settings.socialFacebook || '', qrisImageUrl: settings.qrisImageUrl || '',
    })
  }, [settings])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      if (res.ok) { await fetchSettings(); setSaved(true); setTimeout(() => setSaved(false), 2000) }
    } catch (error) { console.error('Failed to save settings:', error) }
    finally { setIsSaving(false) }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Informasi Toko</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Toko</label>
            <input type="text" value={formData.siteName} onChange={(e) => setFormData({ ...formData, siteName: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="Digital Store" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">Nomor WhatsApp</label>
            <input type="text" value={formData.whatsappNumber} onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="6281234567890" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Media Sosial</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Instagram</label>
            <input type="text" value={formData.socialInstagram} onChange={(e) => setFormData({ ...formData, socialInstagram: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="@username" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Twitter</label>
            <input type="text" value={formData.socialTwitter} onChange={(e) => setFormData({ ...formData, socialTwitter: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="@username" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Facebook</label>
            <input type="text" value={formData.socialFacebook} onChange={(e) => setFormData({ ...formData, socialFacebook: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="username" />
          </div>
        </div>
      </div>

      <button onClick={handleSave} disabled={isSaving} className={`px-6 py-3 rounded-lg text-sm font-medium flex items-center gap-2 transition-all ${saved ? 'bg-green-600 text-white' : isSaving ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-[#1a1a2e] text-white hover:bg-[#2a2a4e]'}`}>
        {saved ? <><CheckCircle className="w-4 h-4" /> Tersimpan!</> : isSaving ? <><div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" /> Menyimpan...</> : <><Save className="w-4 h-4" /> Simpan Pengaturan</>}
      </button>
    </div>
  )
}

// ============= ACCOUNT STOCK TAB =============
interface AccountStockItem {
  id: string
  email: string
  password: string
  info: string | null
  isUsed: boolean
  productId: string
  orderId: string | null
  createdAt: string
  order?: { id: string; transactionCode: string; customerName: string; status: string } | null
}

function AccountStockTab() {
  const { products, fetchProducts } = useStore()
  const [groupedStocks, setGroupedStocks] = useState<any[]>([])
  const [allStocks, setAllStocks] = useState<AccountStockItem[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [addFormData, setAddFormData] = useState({ email: '', password: '', info: '', productId: '' })
  const [addLoading, setAddLoading] = useState(false)

  const premiumProducts = products.filter((p) => p.type === 'premium')

  useEffect(() => { fetchProducts() }, [])

  const fetchStocks = async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/account-stock')
      if (res.ok) {
        const data = await res.json()
        setGroupedStocks(data.grouped || [])
        setAllStocks(data.all || [])
      }
    } catch (error) { console.error('Failed to fetch account stocks:', error) }
    finally { setLoading(false) }
  }

  useEffect(() => { fetchStocks() }, [])

  const handleAddStock = async () => {
    if (!addFormData.email || !addFormData.password || !addFormData.productId) return
    setAddLoading(true)
    try {
      const res = await fetch('/api/account-stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: addFormData.email, password: addFormData.password, info: addFormData.info || null, productId: addFormData.productId }),
      })
      if (res.ok) {
        setAddFormData({ email: '', password: '', info: '', productId: '' })
        setShowAddForm(false)
        await fetchStocks()
      } else {
        const data = await res.json()
        alert(data.error || 'Gagal menambah stok akun')
      }
    } catch (error) { console.error('Failed to add account stock:', error) }
    finally { setAddLoading(false) }
  }

  const handleDeleteStock = async (id: string) => {
    if (!confirm('Yakin ingin menghapus akun ini?')) return
    try {
      const res = await fetch(`/api/account-stock/${id}`, { method: 'DELETE' })
      if (res.ok) { await fetchStocks() }
      else {
        const data = await res.json()
        alert(data.error || 'Gagal menghapus akun')
      }
    } catch (error) { console.error('Failed to delete account stock:', error) }
  }

  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({})
  const togglePasswordVisibility = (id: string) => {
    setShowPasswordMap((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const filteredGrouped = selectedProduct
    ? groupedStocks.filter((g: any) => g.product.id === selectedProduct)
    : groupedStocks

  const totalAvailable = allStocks.filter((s) => !s.isUsed).length
  const totalUsed = allStocks.filter((s) => s.isUsed).length

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total Stok</p>
          <p className="text-2xl font-bold text-gray-900">{allStocks.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-sm text-gray-500">Tersedia</p>
          <p className="text-2xl font-bold text-green-600">{totalAvailable}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <p className="text-sm text-gray-500">Terpakai</p>
          <p className="text-2xl font-bold text-red-500">{totalUsed}</p>
        </div>
      </div>

      {/* Filter and add */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setSelectedProduct(null)}
            className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-all ${!selectedProduct ? 'bg-[#1a1a2e] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
          >
            Semua
          </button>
          {premiumProducts.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelectedProduct(p.id)}
              className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-all ${selectedProduct === p.id ? 'bg-[#1a1a2e] text-white' : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'}`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <button
          onClick={() => { setAddFormData({ ...addFormData, productId: selectedProduct || (premiumProducts[0]?.id || '') }); setShowAddForm(true) }}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#1a1a2e] text-white text-sm font-medium rounded-lg hover:bg-[#2a2a4e] transition-colors"
        >
          <Plus className="w-4 h-4" /> Tambah Akun
        </button>
      </div>

      {/* Add form */}
      {showAddForm && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold text-gray-900">Tambah Stok Akun</h3>
            <button onClick={() => setShowAddForm(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X className="w-5 h-5 text-gray-400" /></button>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Produk Premium *</label>
              <select value={addFormData.productId} onChange={(e) => setAddFormData({ ...addFormData, productId: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent">
                <option value="">-- Pilih Produk --</option>
                {premiumProducts.map((p) => (<option key={p.id} value={p.id}>{p.name}</option>))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Email *</label>
                <input type="text" value={addFormData.email} onChange={(e) => setAddFormData({ ...addFormData, email: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="email@example.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Key className="w-3.5 h-3.5" /> Password *</label>
                <input type="text" value={addFormData.password} onChange={(e) => setAddFormData({ ...addFormData, password: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="password123" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1"><Info className="w-3.5 h-3.5" /> Info Tambahan (opsional)</label>
              <input type="text" value={addFormData.info} onChange={(e) => setAddFormData({ ...addFormData, info: e.target.value })} className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e] focus:border-transparent" placeholder="Profile name, region, dll" />
            </div>
            <div className="flex gap-3">
              <button onClick={handleAddStock} disabled={addLoading} className="px-5 py-2.5 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1.5 disabled:opacity-50">
                {addLoading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Menyimpan...</> : <><Save className="w-4 h-4" /> Simpan</>}
              </button>
              <button onClick={() => setShowAddForm(false)} className="px-5 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors">Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* Stock list */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-[#1a1a2e] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredGrouped.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <KeyRound className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-base font-medium text-gray-700">Belum Ada Stok Akun</p>
          <p className="text-sm text-gray-400 mt-1">Tambahkan akun untuk produk premium Anda</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredGrouped.map((group: any) => {
            const available = group.stocks.filter((s: AccountStockItem) => !s.isUsed).length
            const used = group.stocks.filter((s: AccountStockItem) => s.isUsed).length
            return (
              <div key={group.product.id} className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
                      <Package className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{group.product.name}</p>
                      <p className="text-xs text-gray-500">Premium App</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-green-100 text-green-700">{available} Tersedia</span>
                    <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-red-100 text-red-700">{used} Terpakai</span>
                  </div>
                </div>
                <div className="divide-y divide-gray-50">
                  {group.stocks.map((stock: AccountStockItem) => (
                    <div key={stock.id} className="px-5 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="text-sm text-gray-700 truncate">{stock.email}</span>
                        </div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <Key className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="text-sm text-gray-600 font-mono">
                            {showPasswordMap[stock.id] ? stock.password : '••••••••'}
                          </span>
                          <button onClick={() => togglePasswordVisibility(stock.id)} className="p-0.5 hover:bg-gray-200 rounded">
                            {showPasswordMap[stock.id] ? <EyeOff className="w-3 h-3 text-gray-400" /> : <Eye className="w-3 h-3 text-gray-400" />}
                          </button>
                        </div>
                        {stock.info && (
                          <div className="flex items-center gap-2">
                            <Info className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <span className="text-xs text-gray-500 truncate">{stock.info}</span>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-3 shrink-0 ml-3">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${stock.isUsed ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                          {stock.isUsed ? 'Terpakai' : 'Tersedia'}
                        </span>
                        {stock.isUsed && stock.order && (
                          <span className="text-xs text-gray-400" title={`Order: ${stock.order.transactionCode}`}>
                            {stock.order.customerName}
                          </span>
                        )}
                        {!stock.isUsed && (
                          <button onClick={() => handleDeleteStock(stock.id)} className="p-1.5 hover:bg-red-50 rounded-lg transition-colors" title="Hapus">
                            <Trash2 className="w-4 h-4 text-red-400" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

// ============= USERS TAB =============
function UsersTab() {
  const [users, setUsers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/users/list')
      if (res.ok) {
        const data = await res.json()
        setUsers(data)
      }
    } catch (error) {
      console.error('Failed to fetch users:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-[#1a1a2e] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const selectedUserData = users.find((u) => u.id === selectedUser)

  return (
    <div>
      {/* Stats */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-500">{users.length} pengguna terdaftar</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Users list */}
        <div className="lg:col-span-1">
          <div className="bg-white border-3 border-[#1a1a1a] rounded-xl shadow-[4px_4px_0_0_#1a1a1a] overflow-hidden">
            <div className="bg-neu-yellow border-b-3 border-[#1a1a1a] px-4 py-3">
              <h3 className="font-black text-sm flex items-center gap-2">
                <Users className="w-4 h-4" /> Daftar Pengguna
              </h3>
            </div>
            <div className="max-h-[500px] overflow-y-auto">
              {users.length === 0 ? (
                <div className="p-8 text-center">
                  <Users className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-500">Belum ada pengguna</p>
                </div>
              ) : (
                users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setSelectedUser(u.id)}
                    className={`w-full text-left p-3 border-b-2 border-gray-100 hover:bg-neu-yellow/10 transition-colors flex items-center gap-3 ${
                      selectedUser === u.id ? 'bg-neu-yellow/20 border-l-4 border-l-neu-pink' : ''
                    }`}
                  >
                    <div className="w-10 h-10 bg-neu-pink border-2 border-[#1a1a1a] rounded-xl flex items-center justify-center shrink-0 shadow-[2px_2px_0_0_#1a1a1a]">
                      <span className="text-white text-sm font-black">{u.username.charAt(0).toUpperCase()}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-black text-sm truncate">{u.username}</p>
                      <p className="text-[10px] font-semibold text-gray-400">
                        {u.orders?.length || 0} pesanan &middot; {new Date(u.createdAt).toLocaleDateString('id-ID')}
                      </p>
                    </div>
                    <UserCheck className={`w-4 h-4 shrink-0 ${selectedUser === u.id ? 'text-neu-pink' : 'text-gray-300'}`} />
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* User detail */}
        <div className="lg:col-span-2">
          {!selectedUserData ? (
            <div className="bg-white border-3 border-[#1a1a1a] rounded-xl shadow-[4px_4px_0_0_#1a1a1a] p-12 text-center">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="font-medium text-gray-500">Pilih pengguna untuk melihat detail</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* User info card */}
              <div className="bg-white border-3 border-[#1a1a1a] rounded-xl shadow-[4px_4px_0_0_#1a1a1a] p-5">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 bg-neu-pink border-3 border-[#1a1a1a] rounded-2xl flex items-center justify-center shadow-[3px_3px_0_0_#1a1a1a]">
                    <span className="text-white text-xl font-black">{selectedUserData.username.charAt(0).toUpperCase()}</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-black">{selectedUserData.username}</h3>
                    <p className="text-xs font-semibold text-gray-500">
                      Bergabung {new Date(selectedUserData.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3 text-center">
                    <p className="text-xl font-black">{selectedUserData.orders?.length || 0}</p>
                    <p className="text-[10px] font-bold text-gray-500">Total Pesanan</p>
                  </div>
                  <div className="bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3 text-center">
                    <p className="text-xl font-black">{selectedUserData.orders?.filter((o: any) => o.status === 'success').length || 0}</p>
                    <p className="text-[10px] font-bold text-gray-500">Sukses</p>
                  </div>
                  <div className="bg-neu-cream border-2 border-[#1a1a1a] rounded-lg p-3 text-center">
                    <p className="text-xl font-black">{formatPrice(selectedUserData.orders?.filter((o: any) => o.status === 'success').reduce((sum: number, o: any) => sum + (o.variant?.price || 0), 0) || 0)}</p>
                    <p className="text-[10px] font-bold text-gray-500">Total Belanja</p>
                  </div>
                </div>
              </div>

              {/* Transaction history */}
              <div className="bg-white border-3 border-[#1a1a1a] rounded-xl shadow-[4px_4px_0_0_#1a1a1a] overflow-hidden">
                <div className="bg-neu-blue border-b-3 border-[#1a1a1a] px-4 py-3">
                  <h3 className="font-black text-sm text-white flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4" /> Riwayat Transaksi
                  </h3>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {!selectedUserData.orders || selectedUserData.orders.length === 0 ? (
                    <div className="p-8 text-center">
                      <ShoppingCart className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                      <p className="text-sm font-medium text-gray-500">Belum ada transaksi</p>
                    </div>
                  ) : (
                    selectedUserData.orders.map((order: any) => (
                      <div key={order.id} className="p-4 border-b-2 border-gray-100 hover:bg-gray-50 transition-colors">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <span className="text-xs font-mono font-bold text-gray-500">{order.transactionCode}</span>
                              <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                                order.status === 'processing' ? 'bg-blue-100 text-blue-700' :
                                order.status === 'success' ? 'bg-green-100 text-green-700' :
                                order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                'bg-gray-100 text-gray-700'
                              }`}>
                                {order.status === 'pending' ? 'Pending' :
                                 order.status === 'processing' ? 'Diproses' :
                                 order.status === 'success' ? 'Sukses' :
                                 order.status === 'cancelled' ? 'Dibatalkan' : order.status}
                              </span>
                            </div>
                            <p className="text-sm font-bold text-gray-800 truncate">{order.product?.name || '-'}</p>
                            <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                              <span>{order.variant?.name || '-'}</span>
                              <span>&middot;</span>
                              <span>{order.variant ? formatPrice(order.variant.price) : '-'}</span>
                              <span>&middot;</span>
                              <span>{order.paymentMethod}</span>
                            </div>
                            <p className="text-[10px] text-gray-400 mt-1">
                              {new Date(order.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ============= TELEGRAM TAB =============
function TelegramTab() {
  const { settings, fetchSettings } = useStore()
  const [botToken, setBotToken] = useState('')
  const [chatId, setChatId] = useState('')
  const [isTesting, setIsTesting] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [isConfigured, setIsConfigured] = useState(false)
  const [botStatus, setBotStatus] = useState<{ botServiceStatus: string; botInfo: { id: number; username: string; first_name: string } | null } | null>(null)
  const [isCheckingStatus, setIsCheckingStatus] = useState(false)

  useEffect(() => {
    fetchSettings()
    checkBotStatus()
  }, [])

  useEffect(() => {
    if (settings.telegramBotToken) {
      setBotToken(settings.telegramBotToken)
    }
    if (settings.telegramChatId) {
      setChatId(settings.telegramChatId)
    }
    setIsConfigured(!!settings.telegramBotToken && !!settings.telegramChatId)
  }, [settings])

  const [isRestarting, setIsRestarting] = useState(false)

  const checkBotStatus = async () => {
    setIsCheckingStatus(true)
    try {
      const res = await fetch('/api/telegram/bot-status')
      if (res.ok) {
        const data = await res.json()
        setBotStatus(data)
      }
    } catch (error) {
      console.error('Failed to check bot status:', error)
    } finally {
      setIsCheckingStatus(false)
    }
  }

  const handleRestartBot = async () => {
    setIsRestarting(true)
    try {
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'restart' }),
      })
      const data = await res.json()
      if (data.success) {
        // Wait a moment then re-check status
        setTimeout(() => checkBotStatus(), 3000)
      }
    } catch (error) {
      console.error('Failed to restart bot:', error)
    } finally {
      setIsRestarting(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    setSaveSuccess(false)
    setTestResult(null)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          telegramBotToken: botToken,
          telegramChatId: chatId,
        }),
      })
      if (res.ok) {
        await fetchSettings()
        setSaveSuccess(true)
        setIsConfigured(!!botToken && !!chatId)
        setTimeout(() => setSaveSuccess(false), 3000)
        // Reload settings on bot service & re-check status
        try {
          await fetch('/api/telegram', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'reload-settings' }),
          })
        } catch (e) { /* ignore */ }
        setTimeout(() => checkBotStatus(), 2000)
      }
    } catch (error) {
      console.error('Failed to save Telegram settings:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleTest = async () => {
    if (!botToken || !chatId) {
      setTestResult({ success: false, message: 'Bot Token dan Chat ID harus diisi terlebih dahulu' })
      return
    }
    setIsTesting(true)
    setTestResult(null)
    try {
      const res = await fetch('/api/telegram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ botToken, chatId, action: 'test' }),
      })
      const data = await res.json()
      setTestResult(data)
    } catch (error) {
      setTestResult({ success: false, message: 'Gagal menghubungi server' })
    } finally {
      setIsTesting(false)
    }
  }

  const botCommands = [
    { cmd: '/start', desc: 'Mulai bot & tampilkan menu utama' },
    { cmd: '/transaksi', desc: 'Lihat transaksi terbaru' },
    { cmd: '/transaksi_pending', desc: 'Lihat transaksi yang belum di-ACC' },
    { cmd: '/transaksi_sukses', desc: 'Lihat transaksi berhasil' },
    { cmd: '/cek_transaksi <kode>', desc: 'Cek detail transaksi by kode' },
    { cmd: '/users', desc: 'Lihat daftar user terdaftar' },
    { cmd: '/user_detail <username>', desc: 'Lihat detail user & riwayat' },
    { cmd: '/dashboard', desc: 'Statistik dashboard toko' },
    { cmd: '/produk', desc: 'Daftar produk toko' },
    { cmd: '/help', desc: 'Bantuan & daftar command' },
  ]

  return (
    <div className="space-y-6">
      {/* Bot Status Card */}
      <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-6 shadow-[4px_4px_0_0_#1a1a1a]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center border-2 border-[#1a1a1a] ${isConfigured ? 'bg-neu-green' : 'bg-gray-100'}`}>
              {isConfigured ? (
                <Bot className="w-7 h-7 text-[#1a1a1a]" />
              ) : (
                <Bot className="w-7 h-7 text-gray-400" />
              )}
            </div>
            <div>
              <h3 className="text-lg font-black text-[#1a1a1a]">Telegram Bot Control</h3>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1.5">
                  {isConfigured ? (
                    <>
                      <Wifi className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-bold text-green-600">Bot Terhubung</span>
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-4 h-4 text-gray-400" />
                      <span className="text-sm font-bold text-gray-400">Belum Dikonfigurasi</span>
                    </>
                  )}
                </div>
                {botStatus?.botInfo && (
                  <span className="text-xs font-bold text-gray-500">
                    @{botStatus.botInfo.username}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleRestartBot}
              disabled={isRestarting || !isConfigured}
              className={`p-2.5 border-2 border-[#1a1a1a] rounded-xl shadow-[2px_2px_0_0_#1a1a1a] hover:shadow-[3px_3px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all ${isRestarting || !isConfigured ? 'bg-gray-100 text-gray-400' : 'bg-neu-yellow text-[#1a1a1a]'}`}
              title="Restart Bot Service"
            >
              <Zap className={`w-4 h-4 ${isRestarting ? 'animate-pulse' : ''}`} />
            </button>
            <button
              onClick={checkBotStatus}
              disabled={isCheckingStatus}
              className="p-2.5 border-2 border-[#1a1a1a] rounded-xl shadow-[2px_2px_0_0_#1a1a1a] hover:shadow-[3px_3px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5 transition-all bg-white"
              title="Refresh Status"
            >
              <RefreshCw className={`w-4 h-4 text-[#1a1a1a] ${isCheckingStatus ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Service Status Bar */}
        <div className="flex items-center gap-4 p-3 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg">
          <div className="flex items-center gap-2">
            <div className={`w-3 h-3 rounded-full ${botStatus?.botServiceStatus === 'running' ? 'bg-green-500 animate-pulse' : botStatus?.botServiceStatus === 'offline' ? 'bg-red-500' : 'bg-yellow-500'}`} />
            <span className="text-sm font-bold text-[#1a1a1a]">
              Bot Service: {botStatus?.botServiceStatus === 'running' ? 'Running' : botStatus?.botServiceStatus === 'offline' ? 'Offline' : 'Unknown'}
            </span>
          </div>
          {botStatus?.botServiceStatus === 'running' && (
            <div className="flex items-center gap-1 ml-auto">
              <Zap className="w-4 h-4 text-neu-yellow" />
              <span className="text-xs font-bold text-green-600">Aktif & Mendengarkan</span>
            </div>
          )}
        </div>

        <p className="text-sm text-gray-600 font-semibold mt-3">
          Bot Telegram sebagai pusat kontrol admin. ACC/reject transaksi, cek user, dan kelola toko langsung dari Telegram.
        </p>
      </div>

      {/* Configuration Form */}
      <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-6 shadow-[4px_4px_0_0_#1a1a1a]">
        <h3 className="text-base font-black text-[#1a1a1a] mb-5 flex items-center gap-2">
          <Key className="w-5 h-5" />
          Konfigurasi Bot
        </h3>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-black text-[#1a1a1a] mb-2">
              Bot Token <span className="text-neu-red">*</span>
            </label>
            <input
              type="password"
              value={botToken}
              onChange={(e) => setBotToken(e.target.value)}
              className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[3px_3px_0_0_#1a1a1a] focus:shadow-[5px_5px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none"
              placeholder="123456789:ABCdefGHIjklMNOpqrsTUVwxyz"
            />
            <p className="text-xs text-gray-500 mt-1.5 font-semibold">
              Dapatkan token dari @BotFather di Telegram
            </p>
          </div>

          <div>
            <label className="block text-sm font-black text-[#1a1a1a] mb-2">
              Admin Chat ID <span className="text-neu-red">*</span>
            </label>
            <input
              type="text"
              value={chatId}
              onChange={(e) => setChatId(e.target.value)}
              className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[3px_3px_0_0_#1a1a1a] focus:shadow-[5px_5px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none"
              placeholder="-1001234567890 atau 123456789"
            />
            <p className="text-xs text-gray-500 mt-1.5 font-semibold">
              Gunakan @userinfobot untuk mendapatkan Chat ID Anda
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-black transition-all border-3 border-[#1a1a1a] ${
                isSaving
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed shadow-[2px_2px_0_0_#1a1a1a]'
                  : saveSuccess
                  ? 'bg-neu-green text-[#1a1a1a] shadow-[4px_4px_0_0_#1a1a1a]'
                  : 'bg-neu-yellow text-[#1a1a1a] shadow-[4px_4px_0_0_#1a1a1a] hover:shadow-[5px_5px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5'
              }`}
            >
              {isSaving ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  Menyimpan...
                </>
              ) : saveSuccess ? (
                <>
                  <Check className="w-4 h-4" />
                  Tersimpan!
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Simpan Pengaturan
                </>
              )}
            </button>

            <button
              onClick={handleTest}
              disabled={isTesting || !botToken || !chatId}
              className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-black transition-all border-3 border-[#1a1a1a] ${
                isTesting || !botToken || !chatId
                  ? 'bg-gray-200 text-gray-500 cursor-not-allowed shadow-[2px_2px_0_0_#1a1a1a]'
                  : 'bg-[#1a1a1a] text-white shadow-[4px_4px_0_0_#1a1a1a] hover:shadow-[5px_5px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5'
              }`}
            >
              {isTesting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Menguji...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Test Koneksi
                </>
              )}
            </button>
          </div>

          {testResult && (
            <div className={`p-4 rounded-xl border-3 border-[#1a1a1a] shadow-[3px_3px_0_0_#1a1a1a] ${
              testResult.success ? 'bg-neu-green/20' : 'bg-neu-red/20'
            }`}>
              <div className="flex items-center gap-2">
                {testResult.success ? (
                  <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
                )}
                <span className={`text-sm font-bold ${testResult.success ? 'text-green-700' : 'text-red-700'}`}>
                  {testResult.message}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bot Commands Reference */}
      <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-6 shadow-[4px_4px_0_0_#1a1a1a]">
        <h3 className="text-base font-black text-[#1a1a1a] mb-4 flex items-center gap-2">
          <Terminal className="w-5 h-5" />
          Command Bot
        </h3>

        <div className="space-y-2">
          {botCommands.map((cmd, idx) => (
            <div key={idx} className="flex items-start gap-3 p-2.5 bg-neu-cream border-2 border-[#1a1a1a] rounded-lg">
              <code className="text-xs font-mono font-bold text-[#1a1a1a] bg-neu-yellow px-2 py-0.5 rounded border border-[#1a1a1a] whitespace-nowrap">
                {cmd.cmd}
              </code>
              <span className="text-xs font-semibold text-gray-600">{cmd.desc}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 p-3 bg-neu-blue/10 border-2 border-neu-blue/30 rounded-lg">
          <p className="text-xs font-bold text-neu-blue">
            💡 Ketik <span className="font-black">/start</span> di bot untuk mengakses menu interaktif dengan tombol inline.
          </p>
        </div>
      </div>

      {/* Interactive Bot Preview */}
      <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-6 shadow-[4px_4px_0_0_#1a1a1a]">
        <h3 className="text-base font-black text-[#1a1a1a] mb-4 flex items-center gap-2">
          <MessageSquare className="w-5 h-5" />
          Preview Bot Interaktif
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* New Transaction Notification Preview */}
          <div className="bg-[#1a1a1a] rounded-xl p-3">
            <div className="bg-[#2a2a2a] rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-white text-xs font-bold">Store Bot</span>
              </div>
              <div className="bg-[#3a3a3a] rounded-lg p-3 space-y-1.5">
                <p className="text-yellow-400 text-xs font-bold">🟡 TRANSAKSI BARU 🟡</p>
                <p className="text-gray-300 text-[10px]">📋 Kode: <code className="text-blue-300">TRX-ABC12345</code></p>
                <p className="text-gray-300 text-[10px]">👤 Ahmad • 📱 YouTube Premium</p>
                <p className="text-gray-300 text-[10px]">💳 QRIS • Rp 25.000</p>
              </div>
              <div className="flex gap-2 mt-2">
                <div className="bg-green-600 text-white text-[10px] font-bold px-3 py-1.5 rounded">✅ Approve</div>
                <div className="bg-red-600 text-white text-[10px] font-bold px-3 py-1.5 rounded">❌ Reject</div>
              </div>
              <div className="bg-gray-600 text-white text-[10px] font-bold px-3 py-1.5 rounded inline-block">📋 Detail</div>
            </div>
          </div>

          {/* Bot Menu Preview */}
          <div className="bg-[#1a1a1a] rounded-xl p-3">
            <div className="bg-[#2a2a2a] rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-7 h-7 bg-blue-500 rounded-full flex items-center justify-center">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-white text-xs font-bold">Store Bot</span>
              </div>
              <div className="bg-[#3a3a3a] rounded-lg p-3">
                <p className="text-white text-xs font-bold mb-1">🤖 Digital Store - Admin Bot</p>
                <p className="text-gray-400 text-[10px]">Selamat datang di pusat kontrol admin!</p>
              </div>
              <div className="grid grid-cols-2 gap-1.5 mt-2">
                <div className="bg-blue-500/30 text-blue-300 text-[10px] font-bold px-2 py-1.5 rounded text-center">📊 Dashboard</div>
                <div className="bg-blue-500/30 text-blue-300 text-[10px] font-bold px-2 py-1.5 rounded text-center">📦 Transaksi</div>
                <div className="bg-yellow-500/30 text-yellow-300 text-[10px] font-bold px-2 py-1.5 rounded text-center">🟡 Pending</div>
                <div className="bg-green-500/30 text-green-300 text-[10px] font-bold px-2 py-1.5 rounded text-center">🟢 Sukses</div>
                <div className="bg-purple-500/30 text-purple-300 text-[10px] font-bold px-2 py-1.5 rounded text-center">👥 Users</div>
                <div className="bg-orange-500/30 text-orange-300 text-[10px] font-bold px-2 py-1.5 rounded text-center">📦 Produk</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Setup Guide */}
      <div className="bg-white border-3 border-[#1a1a1a] rounded-xl p-6 shadow-[4px_4px_0_0_#1a1a1a]">
        <h3 className="text-base font-black text-[#1a1a1a] mb-4 flex items-center gap-2">
          <Info className="w-5 h-5" />
          Cara Setup Telegram Bot
        </h3>

        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="w-8 h-8 bg-neu-yellow border-2 border-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0 shadow-[2px_2px_0_0_#1a1a1a]">
              <span className="text-sm font-black">1</span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#1a1a1a]">Buat Bot di Telegram</p>
              <p className="text-xs text-gray-500 mt-0.5 font-semibold">
                Buka Telegram, cari <span className="font-black text-[#1a1a1a]">@BotFather</span>, kirim perintah <span className="font-black text-[#1a1a1a]">/newbot</span> dan ikuti instruksinya
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-8 h-8 bg-neu-yellow border-2 border-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0 shadow-[2px_2px_0_0_#1a1a1a]">
              <span className="text-sm font-black">2</span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#1a1a1a]">Salin Bot Token</p>
              <p className="text-xs text-gray-500 mt-0.5 font-semibold">
                Setelah bot dibuat, BotFather akan memberikan token. Salin dan tempel di kolom Bot Token di atas
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-8 h-8 bg-neu-yellow border-2 border-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0 shadow-[2px_2px_0_0_#1a1a1a]">
              <span className="text-sm font-black">3</span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#1a1a1a]">Dapatkan Chat ID</p>
              <p className="text-xs text-gray-500 mt-0.5 font-semibold">
                Cari <span className="font-black text-[#1a1a1a]">@userinfobot</span> di Telegram, kirim pesan apapun, dan salin Chat ID yang diberikan
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-8 h-8 bg-neu-yellow border-2 border-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0 shadow-[2px_2px_0_0_#1a1a1a]">
              <span className="text-sm font-black">4</span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#1a1a1a]">Simpan &amp; Test</p>
              <p className="text-xs text-gray-500 mt-0.5 font-semibold">
                Simpan pengaturan, lalu klik &quot;Test Koneksi&quot; untuk memastikan bot berfungsi
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-8 h-8 bg-neu-green border-2 border-[#1a1a1a] rounded-lg flex items-center justify-center shrink-0 shadow-[2px_2px_0_0_#1a1a1a]">
              <span className="text-sm font-black">5</span>
            </div>
            <div>
              <p className="text-sm font-bold text-[#1a1a1a]">Mulai Menggunakan Bot</p>
              <p className="text-xs text-gray-500 mt-0.5 font-semibold">
                Buka bot Anda di Telegram, ketik <span className="font-black text-[#1a1a1a]">/start</span> untuk mengakses menu kontrol admin. Setiap transaksi baru akan otomatis muncul dengan tombol Approve/Reject.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
