import { create } from 'zustand'

export type ViewType = 'store' | 'product-detail' | 'cek-transaksi' | 'profil' | 'produk-sukses' | 'login'

interface Settings {
  siteName: string
  whatsappNumber: string
  socialInstagram: string
  socialTwitter: string
  socialFacebook: string
  bannerUrl: string
  logoUrl: string
  qrisImageUrl: string
  themeMode: string
  themePrimaryColor: string
  themeBackgroundColor: string
  themeAccentColor: string
  telegramBotToken: string
  telegramChatId: string
  mailScheme: string
  mailMailer: string
  mailHost: string
  mailPort: string
  mailUsername: string
  mailPassword: string
  mailFromAddress: string
  mailFromName: string
  musicUrl: string
  musicEnabled: string
  musicAutoplay: string
  tutorialQris: string
  tutorialBank: string
  tutorialEwallet: string
}

interface Badge {
  id: string
  name: string
  icon: string | null
  color: string
  gradientFrom: string | null
  gradientTo: string | null
  iconType: string
  gifUrl: string | null
}

interface Category {
  id: string
  name: string
  icon: string | null
}

interface Variant {
  id: string
  name: string
  duration: number
  price: number
}

interface Product {
  id: string
  name: string
  description: string | null
  usage: string | null
  imageUrl: string | null
  type: string // "premium" or "digital"
  downloadUrl: string | null
  categoryId: string | null
  category: Category | null
  badges: { badge: Badge }[]
  variants: Variant[]
  createdAt: string
  updatedAt: string
}

interface PaymentMethod {
  id: string
  type: string // 'qris', 'ewallet', 'bank'
  name: string
  icon: string | null
  accountNo: string | null
  accountName: string | null
  imageUrl: string | null
  qrisString: string | null
  qrisMode: string // 'static' or 'dynamic'
  color: string | null
  enabled: boolean
  order: number
  createdAt: string
  updatedAt: string
}

interface Order {
  id: string
  transactionCode: string
  customerName: string
  customerPhone: string
  paymentMethod: string
  productId: string
  variantId: string
  status: string
  userId?: string | null
  customerEmail?: string | null
  accountEmail?: string | null
  accountPassword?: string | null
  accountInfo?: string | null
  downloadLink?: string | null
  createdAt: string
  updatedAt: string
  product?: { id: string; name: string; imageUrl: string | null; type?: string; downloadUrl?: string | null }
  variant?: { id: string; name: string; duration: number; price: number }
  user?: { id: string; username: string } | null
}

interface Banner {
  id: string
  imageUrl: string
  title: string | null
  link: string | null
  order: number
  enabled: boolean
  createdAt: string
  updatedAt: string
}

interface AdPopup {
  id: string
  title: string
  description: string | null
  imageUrl: string | null
  link: string | null
  enabled: boolean
  delay: number
  createdAt: string
  updatedAt: string
}

interface User {
  id: string
  username: string
  createdAt: string
}

interface StoreState {
  // View management
  currentView: ViewType
  setCurrentView: (view: ViewType) => void

  // Selected product
  selectedProductId: string | null
  setSelectedProductId: (id: string | null) => void

  // Products
  products: Product[]
  setProducts: (products: Product[]) => void
  fetchProducts: () => Promise<void>

  // Categories
  categories: Category[]
  setCategories: (categories: Category[]) => void
  fetchCategories: () => Promise<void>

  // Badges
  badges: Badge[]
  setBadges: (badges: Badge[]) => void
  fetchBadges: () => Promise<void>

  // Payment Methods
  paymentMethods: PaymentMethod[]
  setPaymentMethods: (methods: PaymentMethod[]) => void
  fetchPaymentMethods: () => Promise<void>

  // Orders
  orders: Order[]
  setOrders: (orders: Order[]) => void
  fetchOrders: () => Promise<void>

  // Banners
  banners: Banner[]
  setBanners: (banners: Banner[]) => void
  fetchBanners: () => Promise<void>

  // Ad Popup
  adPopup: AdPopup | null
  fetchAdPopup: () => Promise<void>

  // Settings
  settings: Settings
  setSettings: (settings: Settings) => void
  fetchSettings: () => Promise<void>

  // Admin auth
  adminToken: string | null
  setAdminToken: (token: string | null) => void
  isAdminAuthenticated: boolean

  // User auth
  user: User | null
  userToken: string | null
  setUserSession: (user: User | null, token: string | null) => void
  isUserAuthenticated: boolean
  fetchUserSession: () => Promise<void>
  userLogout: () => void

  // User orders (for profile/success pages)
  userOrders: Order[]
  fetchUserOrders: () => Promise<void>

  // Loading states
  isLoading: boolean
  setIsLoading: (loading: boolean) => void

  // Active category filter
  activeCategory: string | null
  setActiveCategory: (category: string | null) => void

  // Search
  searchQuery: string
  setSearchQuery: (query: string) => void
}

const defaultSettings: Settings = {
  siteName: 'Digital Store',
  whatsappNumber: '6281234567890',
  socialInstagram: '',
  socialTwitter: '',
  socialFacebook: '',
  bannerUrl: '',
  logoUrl: '',
  qrisImageUrl: '',
  themeMode: 'light',
  themePrimaryColor: '#FFE156',
  themeBackgroundColor: '#FFF8E7',
  themeAccentColor: '#FF6B9D',
  telegramBotToken: '',
  telegramChatId: '',
  mailScheme: '',
  mailMailer: 'smtp',
  mailHost: '',
  mailPort: '587',
  mailUsername: '',
  mailPassword: '',
  mailFromAddress: '',
  mailFromName: '',
  musicUrl: '',
  musicEnabled: 'false',
  musicAutoplay: 'false',
  tutorialQris: '',
  tutorialBank: '',
  tutorialEwallet: '',
}

export const useStore = create<StoreState>((set, get) => ({
  // View
  currentView: 'store',
  setCurrentView: (view) => set({ currentView: view }),

  // Selected product
  selectedProductId: null,
  setSelectedProductId: (id) => set({ selectedProductId: id }),

  // Products
  products: [],
  setProducts: (products) => set({ products }),
  fetchProducts: async () => {
    try {
      const res = await fetch('/api/products')
      if (res.ok) {
        const data = await res.json()
        set({ products: data })
      }
    } catch (error) {
      console.error('Failed to fetch products:', error)
    }
  },

  // Categories
  categories: [],
  setCategories: (categories) => set({ categories }),
  fetchCategories: async () => {
    try {
      const res = await fetch('/api/categories')
      if (res.ok) {
        const data = await res.json()
        set({ categories: data })
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  },

  // Badges
  badges: [],
  setBadges: (badges) => set({ badges }),
  fetchBadges: async () => {
    try {
      const res = await fetch('/api/badges')
      if (res.ok) {
        const data = await res.json()
        set({ badges: data })
      }
    } catch (error) {
      console.error('Failed to fetch badges:', error)
    }
  },

  // Payment Methods
  paymentMethods: [],
  setPaymentMethods: (methods) => set({ paymentMethods: methods }),
  fetchPaymentMethods: async () => {
    try {
      const res = await fetch('/api/payment-methods')
      if (res.ok) {
        const data = await res.json()
        set({ paymentMethods: data })
      }
    } catch (error) {
      console.error('Failed to fetch payment methods:', error)
    }
  },

  // Orders
  orders: [],
  setOrders: (orders) => set({ orders }),
  fetchOrders: async () => {
    try {
      const res = await fetch('/api/orders')
      if (res.ok) {
        const data = await res.json()
        set({ orders: data })
      }
    } catch (error) {
      console.error('Failed to fetch orders:', error)
    }
  },

  // Banners
  banners: [],
  setBanners: (banners) => set({ banners }),
  fetchBanners: async () => {
    try {
      const res = await fetch('/api/banners')
      if (res.ok) {
        const data = await res.json()
        set({ banners: data })
      }
    } catch (error) {
      console.error('Failed to fetch banners:', error)
    }
  },

  // Ad Popup
  adPopup: null,
  fetchAdPopup: async () => {
    try {
      const res = await fetch('/api/popup')
      if (res.ok) {
        const data = await res.json()
        // Find the first enabled popup
        const enabledPopup = data.find((p: AdPopup) => p.enabled)
        set({ adPopup: enabledPopup || null })
      }
    } catch (error) {
      console.error('Failed to fetch ad popup:', error)
    }
  },

  // Settings
  settings: defaultSettings,
  setSettings: (settings) => set({ settings }),
  fetchSettings: async () => {
    try {
      const res = await fetch('/api/settings')
      if (res.ok) {
        const data = await res.json()
        set({ settings: { ...defaultSettings, ...data } })
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error)
    }
  },

  // Admin auth
  adminToken: typeof window !== 'undefined' ? localStorage.getItem('adminToken') : null,
  setAdminToken: (token) => {
    if (token) {
      localStorage.setItem('adminToken', token)
    } else {
      localStorage.removeItem('adminToken')
    }
    set({ adminToken: token })
  },
  isAdminAuthenticated: false,

  // User auth
  user: null,
  userToken: typeof window !== 'undefined' ? localStorage.getItem('userToken') : null,
  setUserSession: (user, token) => {
    if (token) {
      localStorage.setItem('userToken', token)
    } else {
      localStorage.removeItem('userToken')
    }
    if (user) {
      localStorage.setItem('userData', JSON.stringify(user))
    } else {
      localStorage.removeItem('userData')
    }
    set({ user, userToken: token, isUserAuthenticated: !!user })
  },
  isUserAuthenticated: typeof window !== 'undefined' ? !!localStorage.getItem('userToken') : false,
  fetchUserSession: async () => {
    const token = localStorage.getItem('userToken')
    if (!token) {
      set({ user: null, userToken: null, isUserAuthenticated: false })
      return
    }
    try {
      const res = await fetch('/api/users/me', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        set({ user: data, userToken: token, isUserAuthenticated: true })
        localStorage.setItem('userData', JSON.stringify(data))
      } else {
        // Token invalid
        localStorage.removeItem('userToken')
        localStorage.removeItem('userData')
        set({ user: null, userToken: null, isUserAuthenticated: false })
      }
    } catch {
      // Network error, try using cached data
      const cached = localStorage.getItem('userData')
      if (cached && token) {
        try {
          const userData = JSON.parse(cached)
          set({ user: userData, userToken: token, isUserAuthenticated: true })
        } catch {
          set({ user: null, userToken: null, isUserAuthenticated: false })
        }
      }
    }
  },
  userLogout: () => {
    localStorage.removeItem('userToken')
    localStorage.removeItem('userData')
    set({ user: null, userToken: null, isUserAuthenticated: false, userOrders: [], currentView: 'login' })
  },

  // User orders
  userOrders: [],
  fetchUserOrders: async () => {
    const token = localStorage.getItem('userToken')
    if (!token) return
    try {
      const res = await fetch('/api/users/my-orders', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (res.ok) {
        const data = await res.json()
        set({ userOrders: data })
      }
    } catch (error) {
      console.error('Failed to fetch user orders:', error)
    }
  },

  // Loading
  isLoading: false,
  setIsLoading: (loading) => set({ isLoading: loading }),

  // Category filter
  activeCategory: null,
  setActiveCategory: (category) => set({ activeCategory: category }),

  // Search
  searchQuery: '',
  setSearchQuery: (query) => set({ searchQuery: query }),
}))
