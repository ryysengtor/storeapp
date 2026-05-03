'use client'

import { useState } from 'react'
import { useStore } from '@/lib/store'
import { UserPlus, LogIn, Eye, EyeOff, Store, AlertCircle, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const { setUserSession, setCurrentView } = useStore()
  const [isRegister, setIsRegister] = useState(false)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!username.trim() || !password.trim()) {
      setError('Username dan password harus diisi')
      return
    }

    setLoading(true)
    setError('')

    try {
      const endpoint = isRegister ? '/api/users/register' : '/api/users/login'
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: username.trim(), password }),
      })

      const data = await res.json()

      if (!res.ok) {
        setError(data.error || (isRegister ? 'Gagal mendaftar' : 'Login gagal'))
        return
      }

      setUserSession({ id: data.id, username: data.username, createdAt: new Date().toISOString() }, data.token)
      setCurrentView('store')
    } catch {
      setError('Gagal terhubung ke server')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 bg-[var(--theme-bg,#FFF8E7)]">
      <div className="w-full max-w-md">
        {/* Logo & Store Name */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-[var(--theme-primary,#FFE156)] border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-2xl flex items-center justify-center mx-auto shadow-[5px_5px_0_0_var(--theme-card-border,#1a1a1a)] mb-4">
            <Store className="w-10 h-10 text-[var(--theme-text,#1a1a1a)]" />
          </div>
          <h1 className="text-3xl font-black text-[var(--theme-text,#1a1a1a)]">Digital Store</h1>
          <p className="text-sm font-bold text-muted-foreground mt-1">
            {isRegister ? 'Buat akun untuk mulai berbelanja' : 'Masuk ke akun Anda'}
          </p>
        </div>

        {/* Login/Register Card */}
        <div className="neu-card-static p-6 sm:p-8">
          {/* Tab Switcher */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => { setIsRegister(false); setError('') }}
              className={`flex-1 py-3 text-sm font-black flex items-center justify-center gap-2 transition-all ${
                !isRegister
                  ? 'bg-[var(--theme-primary,#FFE156)] border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-xl shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)]'
                  : 'bg-transparent border-2 border-dashed border-[var(--theme-card-border,#1a1a1a)] rounded-xl opacity-50 hover:opacity-80'
              }`}
            >
              <LogIn className="w-4 h-4" />
              Masuk
            </button>
            <button
              onClick={() => { setIsRegister(true); setError('') }}
              className={`flex-1 py-3 text-sm font-black flex items-center justify-center gap-2 transition-all ${
                isRegister
                  ? 'bg-[var(--theme-primary,#FFE156)] border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-xl shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)]'
                  : 'bg-transparent border-2 border-dashed border-[var(--theme-card-border,#1a1a1a)] rounded-xl opacity-50 hover:opacity-80'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              Daftar
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-sm font-black mb-1.5 block">👤 Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="neu-input w-full px-4 py-3 text-sm font-semibold"
                placeholder="Minimal 3 karakter"
                minLength={3}
                maxLength={20}
                autoComplete="username"
              />
            </div>

            <div>
              <label className="text-sm font-black mb-1.5 block">🔒 Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="neu-input w-full px-4 py-3 pr-12 text-sm font-semibold"
                  placeholder="Minimal 4 karakter"
                  minLength={4}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="bg-neu-red/10 border-3 border-neu-red rounded-xl p-3 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-neu-red shrink-0" />
                <p className="text-sm font-bold text-neu-red">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || !username.trim() || !password.trim()}
              className={`w-full py-4 text-base flex items-center justify-center gap-2 ${
                loading || !username.trim() || !password.trim()
                  ? 'bg-gray-300 border-3 border-[#1a1a1a] rounded-xl font-bold cursor-not-allowed opacity-50'
                  : 'neu-btn-pink'
              }`}
            >
              {loading ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
              ) : isRegister ? (
                <><UserPlus className="w-5 h-5" /> Daftar Sekarang</>
              ) : (
                <><LogIn className="w-5 h-5" /> Masuk</>
              )}
            </button>
          </form>

          {/* Switch hint */}
          <p className="text-xs text-center text-muted-foreground font-semibold mt-4">
            {isRegister ? 'Sudah punya akun?' : 'Belum punya akun?'}{' '}
            <button
              onClick={() => { setIsRegister(!isRegister); setError('') }}
              className="text-neu-pink font-black hover:underline"
            >
              {isRegister ? 'Masuk di sini' : 'Daftar di sini'}
            </button>
          </p>
        </div>

        {/* Admin link */}
        <p className="text-center mt-6">
          <a
            href="/admin"
            className="text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
          >
            🔐 Masuk sebagai Admin
          </a>
        </p>
      </div>
    </div>
  )
}
