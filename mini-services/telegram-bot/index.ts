import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { createServer } from 'http'

// ============================================================
// SUPABASE CLIENT
// ============================================================
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''

let supabaseAdmin: SupabaseClient | null = null

function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdmin) {
    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
    }
    supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }
  return supabaseAdmin
}

function isSupabaseConfigured(): boolean {
  return !!(SUPABASE_URL && SUPABASE_SERVICE_KEY)
}

// ============================================================
// CONFIG
// ============================================================
const BOT_SERVICE_PORT = 3002
const POLL_TIMEOUT = 35
const POLL_RETRY_DELAY = 3000
const MAX_CONSECUTIVE_ERRORS = 10
const SETTINGS_CACHE_MS = 15000
const TELEGRAM_API_BASE = 'https://api.telegram.org/bot'

// ============================================================
// TYPES
// ============================================================
interface TelegramSettings { botToken: string; chatId: string }

// ============================================================
// STATE
// ============================================================
let lastUpdateId = 0
let isPolling = false
let settings: TelegramSettings | null = null
let settingsLastFetched = 0
let consecutiveErrors = 0
let botStartTime = Date.now()
let totalMessagesProcessed = 0
let lastActivityTime: Date | null = null

// ============================================================
// HELPERS
// ============================================================
function escapeMd(text: string): string {
  if (!text) return ''
  return text.replace(/\\/g, '\\\\').replace(/\*/g, '\\*').replace(/_/g, '\\_').replace(/`/g, '\\`').replace(/\[/g, '\\[')
}

function safeTruncate(text: string, maxLen = 4000): string {
  if (text.length <= maxLen) return text
  return text.substring(0, maxLen - 20) + '\n\n... (truncated)'
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(price)
}

function formatDate(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
  return date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}

function getStatusEmoji(status: string): string {
  switch (status) {
    case 'pending': return '🟡'
    case 'processing': return '🔵'
    case 'success': return '🟢'
    case 'cancelled': return '🔴'
    case 'paid': return '💰'
    default: return '⚪'
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'pending': return 'Pending'
    case 'processing': return 'Diproses'
    case 'success': return 'Sukses'
    case 'cancelled': return 'Dibatalkan'
    case 'paid': return 'Dibayar'
    default: return status
  }
}

// ============================================================
// DATABASE (Supabase)
// ============================================================
async function getTelegramSettings(forceRefresh = false): Promise<TelegramSettings | null> {
  const now = Date.now()
  if (!forceRefresh && settings && now - settingsLastFetched < SETTINGS_CACHE_MS) return settings

  if (!isSupabaseConfigured()) {
    console.error('[DB] Supabase not configured')
    return null
  }

  try {
    const { data, error } = await getSupabaseAdmin()
      .from('settings')
      .select('key, value')
      .in('key', ['telegramBotToken', 'telegramChatId'])

    if (error) throw error

    const obj: Record<string, string> = {}
    for (const s of (data || [])) obj[s.key] = s.value

    if (obj.telegramBotToken && obj.telegramChatId) {
      settings = { botToken: obj.telegramBotToken, chatId: obj.telegramChatId }
      settingsLastFetched = now
      return settings
    }
  } catch (error) {
    console.error('[DB] Failed to fetch Telegram settings:', error)
  }
  return null
}

function invalidateSettingsCache(): void {
  settings = null
  settingsLastFetched = 0
}

// ============================================================
// TELEGRAM API
// ============================================================
async function telegramAPI(method: string, body?: Record<string, unknown>): Promise<any> {
  const s = await getTelegramSettings()
  if (!s) return null

  const url = `${TELEGRAM_API_BASE}${s.botToken}/${method}`
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
    clearTimeout(timeout)
    const data = await res.json()
    if (!data.ok) console.error(`[TG API] ${method} error:`, data.description || data)
    return data
  } catch (error: any) {
    if (error.name === 'AbortError') console.error(`[TG API] ${method} timed out`)
    else console.error(`[TG API] ${method} failed:`, error.message || error)
    return null
  }
}

async function sendMessage(
  chatId: string | number,
  text: string,
  options?: { parse_mode?: string; disable_web_page_preview?: boolean }
): Promise<boolean> {
  const safeText = safeTruncate(text)
  const result = await telegramAPI('sendMessage', {
    chat_id: chatId,
    text: safeText,
    parse_mode: options?.parse_mode || 'Markdown',
    disable_web_page_preview: options?.disable_web_page_preview ?? true,
  })
  if (!result?.ok && result?.description?.includes('parse')) {
    const plainResult = await telegramAPI('sendMessage', {
      chat_id: chatId,
      text: safeText.replace(/[*_`\[\]()~>#+\-=|{}.!\\]/g, ''),
      disable_web_page_preview: true,
    })
    return plainResult?.ok || false
  }
  return result?.ok || false
}

// ============================================================
// MESSAGE HANDLER - NOTIFICATION ONLY
// ============================================================
async function handleIncomingMessage(chatId: number, text: string, fromUser: any): Promise<void> {
  const s = await getTelegramSettings()
  if (!s) return

  // Only respond to the configured admin chat
  if (String(chatId) !== String(s.chatId)) return

  lastActivityTime = new Date()
  totalMessagesProcessed++
  console.log(`[BOT] Message from ${fromUser?.username || fromUser?.id}: ${text}`)

  // Bot is notification-only
  await sendMessage(chatId, `🔔 *Bot Notifikasi Aktif*\n\nBot ini hanya berfungsi untuk mengirim notifikasi otomatis:\n\n🟡 Transaksi Pending\n🟢 Transaksi Sukses\n🔴 Transaksi Dibatalkan\n🆕 User Baru Mendaftar\n\n⚠️ Semua kontrol dikelola melalui *Admin Panel* website.\n\n_Database: Supabase PostgreSQL_`)
}

// ============================================================
// POLLING
// ============================================================
async function pollUpdates(): Promise<void> {
  const s = await getTelegramSettings()
  if (!s) {
    consecutiveErrors++
    return
  }

  try {
    const url = `${TELEGRAM_API_BASE}${s.botToken}/getUpdates?offset=${lastUpdateId + 1}&timeout=${POLL_TIMEOUT}&allowed_updates=%5B%22message%22%5D`
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), (POLL_TIMEOUT + 10) * 1000)

    const res = await fetch(url, { signal: controller.signal })
    clearTimeout(timeout)

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`)
    }

    const data = await res.json()

    if (data.ok && data.result && data.result.length > 0) {
      for (const update of data.result) {
        lastUpdateId = Math.max(lastUpdateId, update.update_id)

        if (update.message) {
          const chatId = update.message.chat?.id
          const text = update.message.text || ''
          const from = update.message.from

          if (chatId && text) {
            await handleIncomingMessage(chatId, text, from).catch((err) =>
              console.error('[BOT] Error handling message:', err)
            )
          }
        }
      }
    }

    consecutiveErrors = 0
  } catch (error: any) {
    consecutiveErrors++
    if (error.name !== 'AbortError') {
      console.error(`[BOT] Poll error (${consecutiveErrors}/${MAX_CONSECUTIVE_ERRORS}):`, error.message || error)
    }
  }
}

async function startPolling(): Promise<void> {
  if (isPolling) return
  isPolling = true
  console.log('[BOT] Starting notification-only polling...')

  while (isPolling && consecutiveErrors < MAX_CONSECUTIVE_ERRORS) {
    await pollUpdates()

    if (consecutiveErrors > 0 && consecutiveErrors < MAX_CONSECUTIVE_ERRORS) {
      await new Promise((r) => setTimeout(r, POLL_RETRY_DELAY))
    }
  }

  isPolling = false

  if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
    console.error('[BOT] Too many consecutive errors, stopping polling. Will retry in 30s...')
    setTimeout(async () => {
      consecutiveErrors = 0
      await startPolling()
    }, 30000)
  }
}

// ============================================================
// HTTP SERVER (for admin reload/status)
// ============================================================
const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${BOT_SERVICE_PORT}`)

  if (req.method === 'POST' && url.pathname === '/reload-settings') {
    invalidateSettingsCache()
    consecutiveErrors = 0
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ success: true, message: 'Settings reloaded' }))
    return
  }

  if (req.method === 'GET' && url.pathname === '/status') {
    const s = await getTelegramSettings(true)
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      status: isPolling ? 'running' : 'stopped',
      configured: !!s,
      supabase: isSupabaseConfigured(),
      lastActivity: lastActivityTime,
      uptime: Date.now() - botStartTime,
      totalMessagesProcessed,
      consecutiveErrors,
    }))
    return
  }

  if (req.method === 'GET' && url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ ok: true, supabase: isSupabaseConfigured() }))
    return
  }

  res.writeHead(404)
  res.end('Not Found')
})

// ============================================================
// MAIN
// ============================================================
async function main() {
  console.log('[BOT] Initializing with Supabase backend...')

  if (!isSupabaseConfigured()) {
    console.error('[BOT] Supabase not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY')
    console.log('[BOT] Waiting for Supabase configuration...')
    const configCheck = setInterval(async () => {
      if (isSupabaseConfigured()) {
        console.log('[BOT] Supabase detected, checking settings...')
        clearInterval(configCheck)
        const s = await getTelegramSettings(true)
        if (s) {
          console.log('[BOT] Telegram settings found, starting polling...')
          await startPolling()
        } else {
          console.log('[BOT] No Telegram settings in database. Waiting for admin configuration...')
          waitForSettings()
        }
      }
    }, 10000)
  } else {
    // Start HTTP server
    server.listen(BOT_SERVICE_PORT, () => {
      console.log(`[BOT] HTTP server on port ${BOT_SERVICE_PORT}`)
    })

    // Initial settings check
    const s = await getTelegramSettings(true)
    if (s) {
      console.log('[BOT] Telegram settings found, starting polling...')
      await startPolling()
    } else {
      console.log('[BOT] No Telegram settings found. Waiting for configuration...')
      waitForSettings()
    }
  }
}

function waitForSettings() {
  const settingsCheck = setInterval(async () => {
    const settings = await getTelegramSettings(true)
    if (settings && !isPolling) {
      console.log('[BOT] Settings detected, starting polling...')
      clearInterval(settingsCheck)
      await startPolling()
    }
  }, 10000)
}

main().catch((err) => {
  console.error('[BOT] Fatal error:', err)
  process.exit(1)
})
