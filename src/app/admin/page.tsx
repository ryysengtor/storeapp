'use client'

import { useStore } from '@/lib/store'
import { useState, useEffect } from 'react'
import { Shield, Eye, EyeOff, AlertCircle, Database } from 'lucide-react'
import AdminDashboard from '@/components/admin/AdminDashboard'
import SupabaseSetup from '@/components/store/SupabaseSetup'

export default function AdminPage() {
  const { adminToken, setAdminToken } = useStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [supabaseStatus, setSupabaseStatus] = useState<'checking' | 'not-configured' | 'configured'>('checking')

  // Check Supabase connection
  useEffect(() => {
    const checkSupabase = async () => {
      try {
        const res = await fetch('/api/setup/status')
        if (res.ok) {
          const data = await res.json()
          if (data.connected) {
            setSupabaseStatus('configured')
          } else {
            setSupabaseStatus('not-configured')
          }
        } else {
          setSupabaseStatus('not-configured')
        }
      } catch {
        setSupabaseStatus('not-configured')
      }
    }
    checkSupabase()
  }, [])

  useEffect(() => {
    if (adminToken) {
      setIsAuthenticated(true)
    } else {
      setIsAuthenticated(false)
    }
  }, [adminToken])

  // Show Supabase setup if not connected
  if (supabaseStatus === 'not-configured') {
    return <SupabaseSetup />
  }

  if (supabaseStatus === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FFF8E7]">
        <div className="w-12 h-12 bg-neu-yellow border-3 border-[#1a1a1a] rounded-xl flex items-center justify-center shadow-[4px_4px_0_0_#1a1a1a] animate-bounce">
          <Database className="w-6 h-6 text-[#1a1a1a]" />
        </div>
      </div>
    )
  }

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Username dan password harus diisi')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      const data = await res.json()

      if (res.ok && data.success) {
        setAdminToken(data.token)
        setIsAuthenticated(true)
      } else {
        setError(data.error || 'Login gagal')
      }
    } catch {
      setError('Terjadi kesalahan. Coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    setAdminToken(null)
    setIsAuthenticated(false)
  }

  if (isAuthenticated && adminToken) {
    return <AdminDashboard onLogout={handleLogout} />
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FFF8E7] p-4">
      <div className="w-full max-w-md">
        <div className="bg-white border-3 border-[#1a1a1a] rounded-2xl shadow-[8px_8px_0_0_#1a1a1a] p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-neu-yellow border-3 border-[#1a1a1a] rounded-xl flex items-center justify-center mx-auto mb-4 shadow-[4px_4px_0_0_#1a1a1a]">
              <Shield className="w-8 h-8 text-[#1a1a1a]" />
            </div>
            <h1 className="text-2xl font-black text-[#1a1a1a]">Admin Panel</h1>
            <p className="text-sm font-bold text-gray-500 mt-1">
              Masuk untuk mengelola toko digital Anda
            </p>
          </div>

          {error && (
            <div className="bg-neu-red/10 border-3 border-neu-red rounded-xl p-3 mb-5 flex items-center gap-2 shadow-[2px_2px_0_0_#1a1a1a]">
              <AlertCircle className="w-4 h-4 text-neu-red shrink-0" />
              <span className="text-sm font-bold text-neu-red">{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-black text-[#1a1a1a] mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[3px_3px_0_0_#1a1a1a] focus:shadow-[5px_5px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none"
                placeholder="admin"
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>

            <div>
              <label className="block text-sm font-black text-[#1a1a1a] mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 border-3 border-[#1a1a1a] rounded-xl text-sm font-semibold shadow-[3px_3px_0_0_#1a1a1a] focus:shadow-[5px_5px_0_0_#1a1a1a] focus:-translate-x-0.5 focus:-translate-y-0.5 transition-all outline-none"
                  placeholder="••••••"
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-[#1a1a1a]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              onClick={handleLogin}
              disabled={isLoading}
              className={`w-full py-3.5 rounded-xl text-sm font-black flex items-center justify-center gap-2 transition-all border-3 border-[#1a1a1a] ${
                isLoading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-[2px_2px_0_0_#1a1a1a]'
                  : 'bg-[#1a1a1a] text-white shadow-[4px_4px_0_0_#1a1a1a] hover:shadow-[6px_6px_0_0_#1a1a1a] hover:-translate-x-0.5 hover:-translate-y-0.5'
              }`}
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Masuk...
                </>
              ) : (
                <>
                  <Shield className="w-4 h-4" />
                  Masuk
                </>
              )}
            </button>
          </div>

          <div className="mt-6 text-center">
            <a
              href="/"
              className="text-sm font-bold text-gray-500 hover:text-[#1a1a1a] transition-colors"
            >
              &larr; Kembali ke Toko
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
