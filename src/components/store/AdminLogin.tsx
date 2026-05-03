'use client'

import { useStore } from '@/lib/store'
import { useState } from 'react'
import { Shield, Eye, EyeOff, AlertCircle } from 'lucide-react'

export default function AdminLogin() {
  const { setAdminToken, setCurrentView } = useStore()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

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
        setCurrentView('admin')
      } else {
        setError(data.error || 'Login gagal')
      }
    } catch (error) {
      setError('Terjadi kesalahan. Coba lagi.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="neu-card-static p-8">
        <div className="text-center mb-6">
          <div className="w-16 h-16 bg-neu-yellow border-3 border-[#1a1a1a] rounded-2xl flex items-center justify-center mx-auto shadow-[4px_4px_0_0_#1a1a1a]">
            <Shield className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black mt-4">Admin Login</h2>
          <p className="text-sm text-muted-foreground font-semibold mt-1">
            Masuk untuk mengelola toko
          </p>
        </div>

        {error && (
          <div className="bg-neu-red/10 border-3 border-neu-red rounded-xl p-3 mb-4 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-neu-red shrink-0" />
            <span className="text-sm font-bold text-neu-red">{error}</span>
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-sm font-black mb-1.5 block">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="neu-input w-full px-4 py-3 text-sm font-semibold"
              placeholder="admin"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <div>
            <label className="text-sm font-black mb-1.5 block">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="neu-input w-full px-4 py-3 pr-12 text-sm font-semibold"
                placeholder="••••••"
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            onClick={handleLogin}
            disabled={isLoading}
            className={`w-full py-3.5 text-sm flex items-center justify-center gap-2 ${
              isLoading ? 'bg-gray-300 border-3 border-[#1a1a1a] rounded-xl font-bold cursor-not-allowed' : 'neu-btn'
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-5 h-5 border-3 border-[#1a1a1a] border-t-transparent rounded-full animate-spin" />
                Masuk...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5" />
                Masuk
              </>
            )}
          </button>

          <button
            onClick={() => setCurrentView('store')}
            className="neu-btn-outline w-full py-3 text-sm"
          >
            ← Kembali ke Toko
          </button>
        </div>
      </div>
    </div>
  )
}
