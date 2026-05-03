'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  Database,
  ExternalLink,
  Terminal,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Loader2,
  Zap,
  Server,
  Key,
  RefreshCw,
} from 'lucide-react'

type ConnectionStatus = 'checking' | 'not-configured' | 'configured-not-connected' | 'connected'

interface StepProps {
  number: number
  title: string
  icon: React.ReactNode
  children: React.ReactNode
  isCompleted?: boolean
}

function SetupStep({ number, title, icon, children, isCompleted }: StepProps) {
  return (
    <div className="neu-card-static p-5 sm:p-6">
      <div className="flex items-start gap-4">
        {/* Step number badge */}
        <div
          className={`shrink-0 w-12 h-12 rounded-xl border-3 border-[var(--theme-card-border,#1a1a1a)] flex items-center justify-center text-xl font-black shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)] ${
            isCompleted
              ? 'bg-neu-green text-[#1a1a1a]'
              : 'bg-[var(--theme-primary,#FFE156)] text-[#1a1a1a]'
          }`}
        >
          {isCompleted ? <CheckCircle2 className="w-6 h-6" /> : number}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-3">
            {icon}
            <h3 className="text-lg font-black text-[var(--theme-text,#1a1a1a)]">{title}</h3>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

interface EnvVarProps {
  name: string
  description: string
}

function EnvVarCard({ name, description }: EnvVarProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(name)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="flex items-center justify-between gap-3 bg-[var(--theme-bg,#FFF8E7)] border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-lg p-3">
      <div className="min-w-0">
        <code className="text-sm font-black text-neu-pink break-all">{name}</code>
        <p className="text-xs text-muted-foreground font-semibold mt-0.5">{description}</p>
      </div>
      <button
        onClick={handleCopy}
        className="shrink-0 px-3 py-1.5 text-xs font-bold border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-lg bg-[var(--theme-card-bg,#fff)] shadow-[2px_2px_0_0_var(--theme-card-border,#1a1a1a)] hover:shadow-[3px_3px_0_0_var(--theme-card-border,#1a1a1a)] hover:-translate-y-0.5 transition-all"
      >
        {copied ? '✅ Copied!' : 'Copy'}
      </button>
    </div>
  )
}

export default function SupabaseSetup() {
  const [status, setStatus] = useState<ConnectionStatus>('checking')
  const [errorMessage, setErrorMessage] = useState<string>('')
  const [isChecking, setIsChecking] = useState(false)
  const [isInitializing, setIsInitializing] = useState(false)
  const [initMessage, setInitMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const checkStatus = useCallback(async () => {
    setIsChecking(true)
    setErrorMessage('')
    try {
      const res = await fetch('/api/setup/status')
      const data = await res.json()

      if (data.connected) {
        setStatus('connected')
      } else if (data.configured) {
        setStatus('configured-not-connected')
        setErrorMessage(data.error || 'Could not connect to database')
      } else {
        setStatus('not-configured')
      }
    } catch {
      setStatus('not-configured')
      setErrorMessage('Failed to reach the server')
    } finally {
      setIsChecking(false)
    }
  }, [])

  useEffect(() => {
    checkStatus()
  }, [checkStatus])

  const handleInitialize = async () => {
    setIsInitializing(true)
    setInitMessage(null)
    try {
      const res = await fetch('/api/setup/database', { method: 'POST' })
      const data = await res.json()

      if (data.success) {
        setInitMessage({ type: 'success', text: data.message })
        // Re-check status after successful init
        setTimeout(() => checkStatus(), 1500)
      } else {
        setInitMessage({ type: 'error', text: data.error || data.message })
      }
    } catch {
      setInitMessage({ type: 'error', text: 'Failed to reach the server' })
    } finally {
      setIsInitializing(false)
    }
  }

  const getStatusBadge = () => {
    switch (status) {
      case 'checking':
        return (
          <span className="neu-badge bg-muted text-muted-foreground flex items-center gap-1.5">
            <Loader2 className="w-3 h-3 animate-spin" />
            Checking...
          </span>
        )
      case 'not-configured':
        return (
          <span className="neu-badge bg-neu-red/15 text-neu-red flex items-center gap-1.5">
            <XCircle className="w-3 h-3" />
            Not Configured
          </span>
        )
      case 'configured-not-connected':
        return (
          <span className="neu-badge bg-neu-orange/15 text-neu-orange flex items-center gap-1.5">
            <AlertTriangle className="w-3 h-3" />
            Configured but Not Connected
          </span>
        )
      case 'connected':
        return (
          <span className="neu-badge bg-neu-green/15 text-neu-green flex items-center gap-1.5">
            <CheckCircle2 className="w-3 h-3" />
            Connected
          </span>
        )
    }
  }

  const getStatusIcon = () => {
    switch (status) {
      case 'not-configured':
        return '🔴'
      case 'configured-not-connected':
        return '🟡'
      case 'connected':
        return '🟢'
      default:
        return '⚪'
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--theme-bg,#FFF8E7)]">
      {/* Decorative top bar */}
      <div className="w-full h-2 bg-gradient-to-r from-neu-yellow via-neu-pink to-neu-green" />

      <main className="flex-1 flex items-start justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-10">
            {/* Logo */}
            <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[var(--theme-primary,#FFE156)] border-3 border-[var(--theme-card-border,#1a1a1a)] rounded-2xl flex items-center justify-center mx-auto shadow-[5px_5px_0_0_var(--theme-card-border,#1a1a1a)] mb-5 neu-loading-bounce">
              <Database className="w-10 h-10 sm:w-12 sm:h-12 text-[#1a1a1a]" />
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-[var(--theme-text,#1a1a1a)] tracking-tight">
              Supabase Setup
            </h1>
            <p className="text-sm sm:text-base font-bold text-muted-foreground mt-2 max-w-md mx-auto">
              Connect your Supabase project to get the digital store running. Follow the steps below.
            </p>

            {/* Connection Status */}
            <div className="mt-5 flex items-center justify-center gap-3">
              <span className="text-lg">{getStatusIcon()}</span>
              {getStatusBadge()}
            </div>

            {errorMessage && status === 'configured-not-connected' && (
              <div className="mt-3 max-w-md mx-auto bg-neu-red/10 border-2 border-neu-red rounded-xl p-3">
                <p className="text-xs font-bold text-neu-red">{errorMessage}</p>
              </div>
            )}
          </div>

          {/* Steps */}
          <div className="space-y-5">
            {/* Step 1: Create a Supabase Project */}
            <SetupStep
              number={1}
              title="Create a Supabase Project"
              icon={<Server className="w-5 h-5 text-neu-blue" />}
            >
              <p className="text-sm font-semibold text-muted-foreground mb-3">
                Go to Supabase and create a new project. Choose a strong database password and select the region closest to your users.
              </p>
              <a
                href="https://supabase.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 neu-btn px-4 py-2.5 text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                Open Supabase Dashboard
              </a>
            </SetupStep>

            {/* Step 2: Run the SQL Migration */}
            <SetupStep
              number={2}
              title="Run the SQL Migration"
              icon={<Terminal className="w-5 h-5 text-neu-green" />}
            >
              <p className="text-sm font-semibold text-muted-foreground mb-3">
                Open the <strong>SQL Editor</strong> in your Supabase dashboard and paste the contents of{' '}
                <code className="px-1.5 py-0.5 bg-neu-yellow/30 border border-[var(--theme-card-border,#1a1a1a)] rounded text-xs font-black">
                  supabase-schema.sql
                </code>{' '}
                from the project root. Then click <strong>Run</strong>.
              </p>
              <div className="bg-[var(--theme-bg,#FFF8E7)] border-2 border-[var(--theme-card-border,#1a1a1a)] rounded-lg p-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-3 h-3 rounded-full bg-neu-red border border-[#1a1a1a]" />
                  <div className="w-3 h-3 rounded-full bg-neu-yellow border border-[#1a1a1a]" />
                  <div className="w-3 h-3 rounded-full bg-neu-green border border-[#1a1a1a]" />
                  <span className="text-xs font-bold text-muted-foreground ml-2">SQL Editor</span>
                </div>
                <code className="text-xs font-semibold text-muted-foreground block break-all">
                  Project Root → supabase-schema.sql → Copy All → Paste into SQL Editor → Run
                </code>
              </div>
            </SetupStep>

            {/* Step 3: Configure Environment Variables */}
            <SetupStep
              number={3}
              title="Configure Environment Variables"
              icon={<Key className="w-5 h-5 text-neu-purple" />}
            >
              <p className="text-sm font-semibold text-muted-foreground mb-3">
                Add these 3 required environment variables to your{' '}
                <code className="px-1.5 py-0.5 bg-neu-yellow/30 border border-[var(--theme-card-border,#1a1a1a)] rounded text-xs font-black">
                  .env.local
                </code>{' '}
                file. You can find them in your Supabase project settings under <strong>API</strong>.
              </p>
              <div className="space-y-2.5">
                <EnvVarCard
                  name="NEXT_PUBLIC_SUPABASE_URL"
                  description="Your project URL (e.g. https://xxxxx.supabase.co)"
                />
                <EnvVarCard
                  name="NEXT_PUBLIC_SUPABASE_ANON_KEY"
                  description="The anonymous/public API key"
                />
                <EnvVarCard
                  name="SUPABASE_SERVICE_ROLE_KEY"
                  description="The secret service role key (server-side only)"
                />
              </div>
            </SetupStep>
          </div>

          {/* Action Section */}
          <div className="mt-8 sm:mt-10 space-y-4">
            {/* Check Connection Button */}
            <button
              onClick={checkStatus}
              disabled={isChecking}
              className={`w-full py-4 text-base flex items-center justify-center gap-2.5 ${
                isChecking
                  ? 'bg-gray-300 border-3 border-[#1a1a1a] rounded-xl font-bold cursor-not-allowed opacity-50'
                  : 'neu-btn'
              }`}
            >
              {isChecking ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Checking Connection...
                </>
              ) : (
                <>
                  <RefreshCw className="w-5 h-5" />
                  Check Connection
                </>
              )}
            </button>

            {/* Initialize Database Button - only shown when connected */}
            {status === 'connected' && (
              <button
                onClick={handleInitialize}
                disabled={isInitializing}
                className={`w-full py-4 text-base flex items-center justify-center gap-2.5 ${
                  isInitializing
                    ? 'bg-gray-300 border-3 border-[#1a1a1a] rounded-xl font-bold cursor-not-allowed opacity-50'
                    : 'neu-btn-green'
                }`}
              >
                {isInitializing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Initializing Database...
                  </>
                ) : (
                  <>
                    <Zap className="w-5 h-5" />
                    Initialize Database
                  </>
                )}
              </button>
            )}

            {/* Init message */}
            {initMessage && (
              <div
                className={`border-3 rounded-xl p-4 flex items-center gap-3 ${
                  initMessage.type === 'success'
                    ? 'bg-neu-green/15 border-neu-green'
                    : 'bg-neu-red/15 border-neu-red'
                }`}
              >
                {initMessage.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-neu-green shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-neu-red shrink-0" />
                )}
                <p
                  className={`text-sm font-bold ${
                    initMessage.type === 'success' ? 'text-neu-green' : 'text-neu-red'
                  }`}
                >
                  {initMessage.text}
                </p>
              </div>
            )}

            {/* Help hint */}
            <p className="text-center text-xs font-semibold text-muted-foreground pt-2">
              After setting up environment variables, restart your dev server for changes to take effect.
            </p>
          </div>

          {/* Footer */}
          <footer className="mt-12 pb-8 text-center">
            <p className="text-xs text-muted-foreground font-semibold">
              Digital Store &middot; Powered by Supabase &amp; Next.js
            </p>
          </footer>
        </div>
      </main>
    </div>
  )
}
