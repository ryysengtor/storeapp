import { PrismaClient } from '@prisma/client'
import { createServer } from 'http'

const db = new PrismaClient({ log: ['error'] })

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
interface InlineKeyboardButton { text: string; callback_data: string }
interface InlineKeyboardMarkup { inline_keyboard: InlineKeyboardButton[][] }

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
let totalCallbacksProcessed = 0
let lastActivityTime: Date | null = null
let pendingTransactionInput: Map<number, { type: 'cek_transaksi' | 'user_detail'; chatId: number }> = new Map()

// ============================================================
// MARKDOWN HELPERS
// ============================================================
function escapeMd(text: string): string {
  if (!text) return ''
  return text.replace(/\\/g, '\\\\').replace(/\*/g, '\\*').replace(/_/g, '\\_').replace(/`/g, '\\`').replace(/\[/g, '\\[')
}

function safeTruncate(text: string, maxLen = 4000): string {
  if (text.length <= maxLen) return text
  return text.substring(0, maxLen - 20) + '\n\n... (truncated)'
}

// ============================================================
// FORMATTING HELPERS
// ============================================================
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
// DATABASE HELPERS
// ============================================================
async function getTelegramSettings(forceRefresh = false): Promise<TelegramSettings | null> {
  const now = Date.now()
  if (!forceRefresh && settings && now - settingsLastFetched < SETTINGS_CACHE_MS) return settings

  try {
    const result = await db.setting.findMany({ where: { key: { in: ['telegramBotToken', 'telegramChatId'] } } })
    const obj: Record<string, string> = {}
    for (const s of result) obj[s.key] = s.value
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

async function getOrderWithDetails(orderId: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { user: { select: { id: true, username: true } } },
  })
  if (!order) return null

  const product = await db.product.findUnique({
    where: { id: order.productId },
    select: { id: true, name: true, imageUrl: true, type: true, downloadUrl: true, categoryId: true },
  })
  const variant = await db.variant.findUnique({
    where: { id: order.variantId },
    select: { id: true, name: true, duration: true, price: true },
  })
  const category = product?.categoryId
    ? await db.category.findUnique({ where: { id: product.categoryId }, select: { name: true } })
    : null

  return { order, product, variant, category }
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
  options?: { parse_mode?: string; reply_markup?: InlineKeyboardMarkup; disable_web_page_preview?: boolean }
): Promise<boolean> {
  const safeText = safeTruncate(text)
  const result = await telegramAPI('sendMessage', {
    chat_id: chatId,
    text: safeText,
    parse_mode: options?.parse_mode || 'Markdown',
    disable_web_page_preview: options?.disable_web_page_preview ?? true,
    ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
  })
  if (!result?.ok && result?.description?.includes('parse')) {
    console.log('[TG] Markdown parse failed, sending as plain text')
    const plainResult = await telegramAPI('sendMessage', {
      chat_id: chatId,
      text: safeText.replace(/[*_`\[\]()~>#+\-=|{}.!\\]/g, ''),
      disable_web_page_preview: true,
      ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
    })
    return plainResult?.ok || false
  }
  return result?.ok || false
}

async function sendPhoto(
  chatId: string | number,
  photoUrl: string,
  caption?: string,
  options?: { reply_markup?: InlineKeyboardMarkup }
): Promise<boolean> {
  const safeCaption = caption ? safeTruncate(caption, 1024) : ''
  const result = await telegramAPI('sendPhoto', {
    chat_id: chatId,
    photo: photoUrl,
    caption: safeCaption,
    parse_mode: 'Markdown',
    ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
  })
  if (!result?.ok && result?.description?.includes('parse')) {
    const plainResult = await telegramAPI('sendPhoto', {
      chat_id: chatId,
      photo: photoUrl,
      caption: safeCaption.replace(/[*_`\[\]()~>#+\-=|{}.!\\]/g, ''),
      ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
    })
    return plainResult?.ok || false
  }
  return result?.ok || false
}

async function answerCallbackQuery(callbackQueryId: string, text?: string): Promise<void> {
  await telegramAPI('answerCallbackQuery', { callback_query_id: callbackQueryId, text: text || '' })
}

async function editMessageText(
  chatId: string | number,
  messageId: number,
  text: string,
  options?: { parse_mode?: string; reply_markup?: InlineKeyboardMarkup }
): Promise<boolean> {
  const safeText = safeTruncate(text)
  const result = await telegramAPI('editMessageText', {
    chat_id: chatId,
    message_id: messageId,
    text: safeText,
    parse_mode: options?.parse_mode || 'Markdown',
    ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
  })
  if (!result?.ok && result?.description?.includes('parse')) {
    const plainResult = await telegramAPI('editMessageText', {
      chat_id: chatId,
      message_id: messageId,
      text: safeText.replace(/[*_`\[\]()~>#+\-=|{}.!\\]/g, ''),
      ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
    })
    return plainResult?.ok || false
  }
  return result?.ok || false
}

// ============================================================
// MESSAGE BUILDERS
// ============================================================
function buildOrderDetailMessage(data: { order: any; product: any; variant: any; category: any }): string {
  const { order, product, variant, category } = data
  const statusEmoji = getStatusEmoji(order.status)
  const statusLabel = getStatusLabel(order.status)
  const productType = product?.type === 'premium' ? '📱 Aplikasi Premium' : '💻 Produk Digital'

  let msg = `
${statusEmoji} *DETAIL TRANSAKSI* ${statusEmoji}

📋 *Kode:* \`${escapeMd(order.transactionCode)}\`
📊 *Status:* ${statusEmoji} ${statusLabel}

👤 *Customer:*
   Nama: ${escapeMd(order.customerName || '-')}
   Username: ${escapeMd(order.user?.username || '-')}
   WhatsApp: ${escapeMd(order.customerPhone || '-')}

📦 *Produk:*
   Nama: ${escapeMd(product?.name || '-')}
   Kategori: ${escapeMd(category?.name || '-')}
   Tipe: ${productType}
   Varian: ${escapeMd(variant?.name || '-')}

💳 *Pembayaran:*
   Metode: ${escapeMd(order.paymentMethod || '-')}
   Total: ${variant ? formatPrice(variant.price) : '-'}
`.trim()

  if (order.status === 'success' && order.accountEmail) {
    msg += `\n\n🔑 *Akun Dikirim:*
   Email: \`${escapeMd(order.accountEmail)}\`
   Password: \`${escapeMd(order.accountPassword || '-')}\``
    if (order.accountInfo) msg += `\n   Info: ${escapeMd(order.accountInfo)}`
  }
  if (order.status === 'success' && order.downloadLink) {
    msg += `\n\n📥 *Download:* ${escapeMd(order.downloadLink)}`
  }
  msg += `\n\n🕐 *Waktu:* ${formatDate(order.createdAt)}`
  return msg
}

function buildPendingOrderMessage(data: { order: any; product: any; variant: any; category: any }): string {
  const { order, product, variant, category } = data
  return `
🟡 *TRANSAKSI BARU - MENUNGGU ACC* 🟡

📋 *Kode:* \`${escapeMd(order.transactionCode || '-')}\`

👤 *Customer:*
   Nama: ${escapeMd(order.customerName || '-')}
   Username: ${escapeMd(order.user?.username || '-')}
   WhatsApp: ${escapeMd(order.customerPhone || '-')}

📦 *Produk:*
   Nama: ${escapeMd(product?.name || '-')}
   Kategori: ${escapeMd(category?.name || '-')}
   Varian: ${escapeMd(variant?.name || '-')}

💳 *Pembayaran:*
   Metode: ${escapeMd(order.paymentMethod || '-')}
   Total: ${variant ? formatPrice(variant.price) : '-'}

🕐 *Waktu:* ${formatDate(order.createdAt)}
`.trim()
}

// ============================================================
// KEYBOARD BUILDERS
// ============================================================
function buildMainMenuKeyboard(): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: '🟡 Pending', callback_data: 'cmd:transaksi_pending' },
        { text: '🟢 Sukses', callback_data: 'cmd:transaksi_sukses' },
      ],
      [
        { text: '🔍 Cek Transaksi', callback_data: 'cmd:cek_transaksi_prompt' },
        { text: '📦 Semua Transaksi', callback_data: 'cmd:transaksi' },
      ],
      [
        { text: '📊 Dashboard', callback_data: 'cmd:dashboard' },
        { text: '💰 Revenue', callback_data: 'cmd:revenue' },
      ],
      [
        { text: '👥 Users', callback_data: 'cmd:users' },
        { text: '📦 Produk', callback_data: 'cmd:produk' },
      ],
      [
        { text: '📊 Stok Akun', callback_data: 'cmd:stok' },
        { text: '❓ Help', callback_data: 'cmd:help' },
      ],
    ],
  }
}

function buildApproveKeyboard(orderId: string): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: '✅ APPROVE', callback_data: `approve:${orderId}` },
        { text: '❌ REJECT', callback_data: `reject:${orderId}` },
      ],
      [
        { text: '📋 Detail', callback_data: `detail:${orderId}` },
      ],
    ],
  }
}

function buildBackKeyboard(...buttons: string[]): InlineKeyboardMarkup {
  const rows: InlineKeyboardButton[][] = []
  for (const btn of buttons) {
    rows.push([{ text: btn, callback_data: `cmd:${btn.includes('Menu') ? 'start' : btn.toLowerCase().replace(/\s+/g, '_')}` }])
  }
  rows.push([{ text: '🏠 Menu', callback_data: 'cmd:start' }])
  return { inline_keyboard: rows }
}

// ============================================================
// COMMAND HANDLERS
// ============================================================
async function handleCommand(chatId: number, text: string, fromUser: any): Promise<void> {
  const s = await getTelegramSettings()
  if (!s) {
    await sendMessage(chatId, '⛔ Bot belum dikonfigurasi. Atur Bot Token dan Chat ID di admin panel website.')
    return
  }
  if (String(chatId) !== String(s.chatId)) {
    await sendMessage(chatId, '⛔ Akses ditolak. Bot ini hanya untuk admin.')
    return
  }

  const parts = text.trim().split(/\s+/)
  const command = parts[0].toLowerCase().replace(/@.*$/, '')
  const args = parts.slice(1)

  lastActivityTime = new Date()
  totalMessagesProcessed++
  console.log(`[BOT] Command: ${command} from ${fromUser?.username || fromUser?.id}`)

  // Check if there's a pending input for this chat
  const pending = pendingTransactionInput.get(chatId)
  if (pending) {
    pendingTransactionInput.delete(chatId)
    if (pending.type === 'cek_transaksi') {
      await handleCekTransaksi(chatId, text.trim())
      return
    } else if (pending.type === 'user_detail') {
      await handleUserDetail(chatId, text.trim())
      return
    }
  }

  try {
    switch (command) {
      case '/start': await handleStart(chatId, fromUser); break
      case '/help': await handleHelp(chatId); break
      case '/transaksi': await handleTransaksi(chatId); break
      case '/transaksi_pending': await handleTransaksiByStatus(chatId, 'pending'); break
      case '/transaksi_sukses': await handleTransaksiByStatus(chatId, 'success'); break
      case '/transaksi_dibatalkan': await handleTransaksiByStatus(chatId, 'cancelled'); break
      case '/cek_transaksi': await handleCekTransaksi(chatId, args[0]); break
      case '/users': await handleUsers(chatId); break
      case '/user': await handleUserDetail(chatId, args[0]); break
      case '/dashboard': await handleDashboard(chatId); break
      case '/revenue': await handleRevenue(chatId); break
      case '/produk': await handleProduk(chatId); break
      case '/stok': await handleStok(chatId); break
      case '/stats': await handleDashboard(chatId); break
      default:
        await sendMessage(chatId, `❓ Command tidak dikenali: *${escapeMd(command)}*\n\nKetik /start untuk menu utama atau /help untuk daftar command.`)
    }
  } catch (error) {
    console.error(`[BOT] Error handling command ${command}:`, error)
    await sendMessage(chatId, `❌ Error: ${error instanceof Error ? error.message : 'Unknown error'}`).catch(() => {})
  }
}

// ---- /START ----
async function handleStart(chatId: number, fromUser?: any): Promise<void> {
  const username = fromUser?.first_name || fromUser?.username || 'Admin'
  await sendMessage(chatId, `🤖 *Digital Store - Admin Bot*

Selamat datang, *${escapeMd(username)}!* 👋

Bot ini terintegrasi penuh dengan website toko digital. Semua data sinkron real-time.

⚡ *Fitur Utama:*
• ✅ Approve/Reject transaksi langsung
• 🔍 Cek detail transaksi by kode
• 👥 Lihat daftar & detail user
• 📊 Dashboard statistik + Revenue
• 📦 Cek stok akun premium
• 💰 Laporan pendapatan

🔗 *Sync:* Bot ↔ Website (Real-time)

👇 Gunakan tombol di bawah:`, { reply_markup: buildMainMenuKeyboard() })
}

// ---- /HELP ----
async function handleHelp(chatId: number): Promise<void> {
  await sendMessage(chatId, `📖 *DAFTAR COMMAND*

📦 *Transaksi:*
/transaksi - Semua transaksi terbaru
/transaksi\\_pending - Transaksi pending
/transaksi\\_sukses - Transaksi sukses
/transaksi\\_dibatalkan - Transaksi dibatalkan
/cek\\_transaksi <kode> - Cek detail transaksi

👥 *User:*
/users - Daftar user terdaftar
/user <username> - Detail user

📊 *Statistik:*
/dashboard - Dashboard statistik
/revenue - Laporan pendapatan
/stok - Cek stok akun premium
/produk - Daftar produk

💡 *Tips:*
• Tekan tombol ✅ Approve / ❌ Reject langsung dari notifikasi
• Ketik kode transaksi setelah tombol 🔍 Cek Transaksi
• Semua data real-time sinkron dengan website`, {
    reply_markup: { inline_keyboard: [[{ text: '🏠 Menu Utama', callback_data: 'cmd:start' }]] }
  })
}

// ---- /TRANSAKSI (ALL) ----
async function handleTransaksi(chatId: number): Promise<void> {
  const orders = await db.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: { user: { select: { username: true } } },
  })

  if (orders.length === 0) {
    await sendMessage(chatId, '📦 Belum ada transaksi.', { reply_markup: buildBackKeyboard('📦 Semua') })
    return
  }

  const enriched = await Promise.all(orders.map(async (order) => {
    const product = await db.product.findUnique({ where: { id: order.productId }, select: { name: true, type: true } })
    const variant = await db.variant.findUnique({ where: { id: order.variantId }, select: { name: true, price: true } })
    return { ...order, product, variant }
  }))

  let msg = '📦 *TRANSAKSI TERBARU*\n\n'
  for (const order of enriched) {
    const emoji = getStatusEmoji(order.status)
    const label = getStatusLabel(order.status)
    msg += `${emoji} \`${escapeMd(order.transactionCode)}\`\n`
    msg += `   ${escapeMd(order.product?.name || '-')} • ${order.variant ? formatPrice(order.variant.price) : '-'}\n`
    msg += `   ${escapeMd(order.customerName || '-')} • ${emoji} ${label}\n`
    msg += `   ${formatDate(order.createdAt)}\n\n`
  }
  msg += `_Menampilkan ${orders.length} transaksi terbaru_`

  await sendMessage(chatId, msg, {
    reply_markup: {
      inline_keyboard: [
        [{ text: '🟡 Pending', callback_data: 'cmd:transaksi_pending' }, { text: '🟢 Sukses', callback_data: 'cmd:transaksi_sukses' }],
        [{ text: '🔴 Dibatalkan', callback_data: 'cmd:transaksi_dibatalkan' }],
        [{ text: '🏠 Menu', callback_data: 'cmd:start' }],
      ],
    },
  })
}

// ---- /TRANSAKSI BY STATUS ----
async function handleTransaksiByStatus(chatId: number, status: string): Promise<void> {
  const orders = await db.order.findMany({
    where: { status },
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: { user: { select: { username: true } } },
  })

  const statusLabel = getStatusLabel(status)
  const statusEmoji = getStatusEmoji(status)

  if (orders.length === 0) {
    await sendMessage(chatId, `${statusEmoji} Tidak ada transaksi *${statusLabel}*.`, { reply_markup: buildBackKeyboard('📦 Semua') })
    return
  }

  // For pending/processing orders, show each with approve/reject buttons
  for (const order of orders) {
    const details = await getOrderWithDetails(order.id)
    if (!details) continue

    const msg = buildPendingOrderMessage(details)
    let keyboard: InlineKeyboardMarkup | undefined

    if (status === 'pending' || status === 'processing') {
      keyboard = buildApproveKeyboard(order.id)
    }

    if (details.product?.imageUrl) {
      await sendPhoto(chatId, details.product.imageUrl, msg, { reply_markup: keyboard })
    } else {
      await sendMessage(chatId, msg, { reply_markup: keyboard })
    }
  }

  await sendMessage(chatId, `${statusEmoji} Menampilkan ${orders.length} transaksi *${statusLabel}*.`, {
    reply_markup: {
      inline_keyboard: [
        [{ text: '🏠 Menu', callback_data: 'cmd:start' }, { text: '📦 Semua', callback_data: 'cmd:transaksi' }],
      ],
    },
  })
}

// ---- /CEK_TRANSAKSI ----
async function handleCekTransaksi(chatId: number, code?: string): Promise<void> {
  if (!code) {
    pendingTransactionInput.set(chatId, { type: 'cek_transaksi', chatId })
    await sendMessage(chatId, '🔍 *CEK TRANSAKSI*\n\nSilakan kirim kode transaksi.\n\nFormat: `TRX-XXXXXXXX`\n\nContoh: `TRX-1A2B3C4D`', {
      reply_markup: { inline_keyboard: [[{ text: '❌ Batal', callback_data: 'cmd:start' }]] }
    })
    return
  }

  const order = await db.order.findUnique({
    where: { transactionCode: code.toUpperCase() },
    include: { user: { select: { username: true } } },
  })

  if (!order) {
    await sendMessage(chatId, `❌ Transaksi dengan kode \`${escapeMd(code)}\` tidak ditemukan.`, {
      reply_markup: { inline_keyboard: [[{ text: '🔍 Coba Lagi', callback_data: 'cmd:cek_transaksi_prompt' }], [{ text: '🏠 Menu', callback_data: 'cmd:start' }]] }
    })
    return
  }

  const details = await getOrderWithDetails(order.id)
  if (!details) return

  const msg = buildOrderDetailMessage(details)
  let keyboard: InlineKeyboardMarkup | undefined
  if (order.status === 'pending' || order.status === 'processing') {
    keyboard = {
      inline_keyboard: [
        [{ text: '✅ Approve', callback_data: `approve:${order.id}` }, { text: '❌ Reject', callback_data: `reject:${order.id}` }],
        [{ text: '🏠 Menu', callback_data: 'cmd:start' }],
      ],
    }
  } else {
    keyboard = { inline_keyboard: [[{ text: '🏠 Menu', callback_data: 'cmd:start' }]] }
  }

  if (details.product?.imageUrl) {
    await sendPhoto(chatId, details.product.imageUrl, msg, { reply_markup: keyboard })
  } else {
    await sendMessage(chatId, msg, { reply_markup: keyboard })
  }
}

// ---- /USERS ----
async function handleUsers(chatId: number): Promise<void> {
  const users = await db.user.findMany({ orderBy: { createdAt: 'desc' }, take: 20 })

  if (users.length === 0) {
    await sendMessage(chatId, '👥 Belum ada user terdaftar.', { reply_markup: buildBackKeyboard() })
    return
  }

  let msg = '👥 *DAFTAR USER*\n\n'
  for (const user of users) {
    const orderCount = await db.order.count({ where: { userId: user.id } })
    const successCount = await db.order.count({ where: { userId: user.id, status: 'success' } })
    msg += `👤 \`${escapeMd(user.username)}\`\n`
    msg += `   📦 ${orderCount} transaksi (${successCount} sukses) • ${formatDate(user.createdAt)}\n\n`
  }
  msg += `_Menampilkan ${users.length} user terbaru_`

  const buttons: InlineKeyboardButton[][] = []
  for (const user of users.slice(0, 8)) {
    buttons.push([{ text: `👤 ${user.username}`, callback_data: `user_detail:${user.username}` }])
  }
  buttons.push([{ text: '🏠 Menu', callback_data: 'cmd:start' }])

  await sendMessage(chatId, msg, { reply_markup: { inline_keyboard: buttons } })
}

// ---- /USER <username> ----
async function handleUserDetail(chatId: number, username?: string): Promise<void> {
  if (!username) {
    pendingTransactionInput.set(chatId, { type: 'user_detail', chatId })
    await sendMessage(chatId, '👤 *CEK USER*\n\nSilakan kirim username yang ingin dicek.', {
      reply_markup: { inline_keyboard: [[{ text: '❌ Batal', callback_data: 'cmd:start' }]] }
    })
    return
  }

  const user = await db.user.findUnique({ where: { username } })
  if (!user) {
    await sendMessage(chatId, `❌ User \`${escapeMd(username)}\` tidak ditemukan.`, {
      reply_markup: { inline_keyboard: [[{ text: '👥 Users', callback_data: 'cmd:users' }], [{ text: '🏠 Menu', callback_data: 'cmd:start' }]] }
    })
    return
  }

  const orders = await db.order.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 10 })

  let totalSpent = 0
  let msg = `
👤 *DETAIL USER*

🆔 Username: \`${escapeMd(user.username)}\`
📅 Terdaftar: ${formatDate(user.createdAt)}
📦 Total Transaksi: ${orders.length}
`.trim()

  if (orders.length > 0) {
    msg += '\n\n📋 *Transaksi Terbaru:*\n'
    for (const order of orders.slice(0, 5)) {
      const product = await db.product.findUnique({ where: { id: order.productId }, select: { name: true } })
      const variant = await db.variant.findUnique({ where: { id: order.variantId }, select: { price: true } })
      const emoji = getStatusEmoji(order.status)
      msg += `\n${emoji} \`${escapeMd(order.transactionCode)}\``
      msg += `\n   ${escapeMd(product?.name || '-')} • ${variant ? formatPrice(variant.price) : '-'} • ${getStatusLabel(order.status)}`
      if (order.status === 'success' && variant) totalSpent += variant.price
    }
    if (totalSpent > 0) msg += `\n\n💰 *Total Belanja Sukses:* ${formatPrice(totalSpent)}`
  }

  await sendMessage(chatId, msg, {
    reply_markup: {
      inline_keyboard: [
        [{ text: '🏠 Menu', callback_data: 'cmd:start' }, { text: '👥 Users', callback_data: 'cmd:users' }],
      ],
    },
  })
}

// ---- /DASHBOARD ----
async function handleDashboard(chatId: number): Promise<void> {
  const [
    totalProducts, totalOrders, totalUsers,
    pendingOrders, processingOrders, successOrders, cancelledOrders,
    totalAccounts, usedAccounts,
  ] = await Promise.all([
    db.product.count(),
    db.order.count(),
    db.user.count(),
    db.order.count({ where: { status: 'pending' } }),
    db.order.count({ where: { status: 'processing' } }),
    db.order.count({ where: { status: 'success' } }),
    db.order.count({ where: { status: 'cancelled' } }),
    db.accountStock.count(),
    db.accountStock.count({ where: { isUsed: true } }),
  ])

  const availableAccounts = totalAccounts - usedAccounts

  await sendMessage(chatId, `📊 *DASHBOARD STATISTIK*

📦 *Produk:* ${totalProducts}
👥 *Users:* ${totalUsers}
🛒 *Total Pesanan:* ${totalOrders}
🔑 *Stok Akun:* ${availableAccounts} tersisa / ${totalAccounts} total

📋 *Status Pesanan:*
🟡 Pending: ${pendingOrders}
🔵 Diproses: ${processingOrders}
🟢 Sukses: ${successOrders}
🔴 Dibatalkan: ${cancelledOrders}

_Updated: ${formatDate(new Date())}_`, {
    reply_markup: {
      inline_keyboard: [
        [{ text: '💰 Revenue', callback_data: 'cmd:revenue' }, { text: '📦 Stok', callback_data: 'cmd:stok' }],
        [{ text: '🟡 Pending', callback_data: 'cmd:transaksi_pending' }, { text: '📦 Semua', callback_data: 'cmd:transaksi' }],
        [{ text: '🏠 Menu', callback_data: 'cmd:start' }],
      ],
    },
  })
}

// ---- /REVENUE ----
async function handleRevenue(chatId: number): Promise<void> {
  // Get all successful orders
  const successOrders = await db.order.findMany({
    where: { status: 'success' },
    include: { user: { select: { username: true } } },
  })

  let totalRevenue = 0
  const productRevenue: Record<string, { name: string; revenue: number; count: number }> = {}

  for (const order of successOrders) {
    const variant = await db.variant.findUnique({ where: { id: order.variantId }, select: { price: true } })
    const product = await db.product.findUnique({ where: { id: order.productId }, select: { name: true } })

    if (variant) {
      totalRevenue += variant.price
      const pName = product?.name || 'Unknown'
      if (!productRevenue[order.productId]) {
        productRevenue[order.productId] = { name: pName, revenue: 0, count: 0 }
      }
      productRevenue[order.productId].revenue += variant.price
      productRevenue[order.productId].count++
    }
  }

  // Sort by revenue
  const sortedProducts = Object.values(productRevenue).sort((a, b) => b.revenue - a.revenue)

  let msg = `💰 *LAPORAN PENDAPATAN*

💵 *Total Revenue:* ${formatPrice(totalRevenue)}
🟢 *Transaksi Sukses:* ${successOrders.length}

📊 *Per Produk:*
`

  if (sortedProducts.length === 0) {
    msg += '\n_Belum ada pendapatan_'
  } else {
    for (const p of sortedProducts.slice(0, 10)) {
      msg += `\n📦 ${escapeMd(p.name)}`
      msg += `\n   ${formatPrice(p.revenue)} (${p.count}x)\n`
    }
  }

  msg += `\n_Updated: ${formatDate(new Date())}_`

  await sendMessage(chatId, msg, {
    reply_markup: {
      inline_keyboard: [
        [{ text: '📊 Dashboard', callback_data: 'cmd:dashboard' }],
        [{ text: '🏠 Menu', callback_data: 'cmd:start' }],
      ],
    },
  })
}

// ---- /PRODUK ----
async function handleProduk(chatId: number): Promise<void> {
  const products = await db.product.findMany({
    orderBy: { createdAt: 'desc' },
    take: 15,
    include: { category: { select: { name: true } } },
  })

  if (products.length === 0) {
    await sendMessage(chatId, '📦 Belum ada produk.', { reply_markup: buildBackKeyboard() })
    return
  }

  let msg = '📦 *DAFTAR PRODUK*\n\n'
  for (const product of products) {
    const variantCount = await db.variant.count({ where: { productId: product.id } })
    const stockCount = await db.accountStock.count({ where: { productId: product.id, isUsed: false } })
    const typeEmoji = product.type === 'premium' ? '📱' : '💻'
    msg += `${typeEmoji} *${escapeMd(product.name)}*\n`
    msg += `   Kategori: ${escapeMd(product.category?.name || '-')} • ${variantCount} varian`
    if (product.type === 'premium') msg += ` • 🔑 ${stockCount} stok`
    msg += '\n\n'
  }
  msg += `_Menampilkan ${products.length} produk_`

  await sendMessage(chatId, msg, {
    reply_markup: { inline_keyboard: [[{ text: '🏠 Menu', callback_data: 'cmd:start' }]] }
  })
}

// ---- /STOK (Account Stock) ----
async function handleStok(chatId: number): Promise<void> {
  const products = await db.product.findMany({
    where: { type: 'premium' },
    orderBy: { name: 'asc' },
    select: { id: true, name: true },
  })

  if (products.length === 0) {
    await sendMessage(chatId, '📦 Tidak ada produk premium.', { reply_markup: buildBackKeyboard() })
    return
  }

  let msg = '🔑 *STOK AKUN PREMIUM*\n\n'
  for (const product of products) {
    const available = await db.accountStock.count({ where: { productId: product.id, isUsed: false } })
    const used = await db.accountStock.count({ where: { productId: product.id, isUsed: true } })
    const total = available + used
    const status = available > 0 ? '✅' : '❌'
    msg += `${status} *${escapeMd(product.name)}*\n`
    msg += `   Tersedia: ${available} / ${total} • Terpakai: ${used}\n\n`
  }

  msg += `_Updated: ${formatDate(new Date())}_`

  await sendMessage(chatId, msg, {
    reply_markup: { inline_keyboard: [[{ text: '🏠 Menu', callback_data: 'cmd:start' }]] }
  })
}

// ---- CEK TRANSAKSI PROMPT ----
async function handleCekTransaksiPrompt(chatId: number): Promise<void> {
  pendingTransactionInput.set(chatId, { type: 'cek_transaksi', chatId })
  await sendMessage(chatId, '🔍 *CEK TRANSAKSI*\n\nSilakan kirim kode transaksi.\n\nFormat: `TRX-XXXXXXXX`\n\nContoh: `TRX-1A2B3C4D`', {
    reply_markup: { inline_keyboard: [[{ text: '❌ Batal', callback_data: 'cmd:start' }]] }
  })
}

// ============================================================
// CALLBACK QUERY HANDLER
// ============================================================
async function handleCallbackQuery(callbackQuery: any): Promise<void> {
  const { data, message, from } = callbackQuery
  const chatId = message?.chat?.id

  if (!data || !chatId) {
    await answerCallbackQuery(callbackQuery.id, '❌ Invalid callback')
    return
  }

  const s = await getTelegramSettings()
  if (!s || String(chatId) !== String(s.chatId)) {
    await answerCallbackQuery(callbackQuery.id, '⛔ Akses ditolak')
    return
  }

  lastActivityTime = new Date()
  totalCallbacksProcessed++
  console.log(`[BOT] Callback: ${data} from ${from?.username || from?.id}`)

  try {
    if (data.startsWith('approve:')) await handleApprove(callbackQuery)
    else if (data.startsWith('reject:')) await handleReject(callbackQuery)
    else if (data.startsWith('detail:')) await handleDetail(callbackQuery)
    else if (data.startsWith('user_detail:')) await handleUserDetailCallback(callbackQuery)
    else if (data.startsWith('cmd:')) await handleCommandCallback(callbackQuery)
    else if (data === 'noop') await answerCallbackQuery(callbackQuery.id, '✅ Action sudah dilakukan')
    else await answerCallbackQuery(callbackQuery.id, '❓ Unknown action')
  } catch (error) {
    console.error('[BOT] Error handling callback:', error)
    await answerCallbackQuery(callbackQuery.id, '❌ Terjadi error').catch(() => {})
  }
}

// ---- APPROVE ----
async function handleApprove(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const messageId = message.message_id
  const orderId = data.replace('approve:', '')

  await answerCallbackQuery(callbackQuery.id, '⏳ Memproses approve...')

  const order = await db.order.findUnique({ where: { id: orderId } })
  if (!order) { await answerCallbackQuery(callbackQuery.id, '❌ Transaksi tidak ditemukan'); return }
  if (order.status === 'success') { await answerCallbackQuery(callbackQuery.id, '✅ Sudah di-approve sebelumnya'); return }
  if (order.status === 'cancelled') { await answerCallbackQuery(callbackQuery.id, '❌ Sudah ditolak, tidak bisa di-approve'); return }

  const product = await db.product.findUnique({ where: { id: order.productId } })
  const updateData: Record<string, unknown> = { status: 'success' }
  let deliveryInfo = ''

  if (product) {
    if (product.type === 'premium') {
      const availableAccount = await db.accountStock.findFirst({ where: { productId: product.id, isUsed: false } })
      if (availableAccount) {
        await db.accountStock.update({ where: { id: availableAccount.id }, data: { isUsed: true, orderId: order.id } })
        updateData.accountEmail = availableAccount.email
        updateData.accountPassword = availableAccount.password
        updateData.accountInfo = availableAccount.info
        deliveryInfo = `\n\n🔑 *Akun Dikirim:*\n   Email: \`${escapeMd(availableAccount.email)}\`\n   Password: \`${escapeMd(availableAccount.password)}\``
        if (availableAccount.info) deliveryInfo += `\n   Info: ${escapeMd(availableAccount.info)}`
      } else {
        deliveryInfo = '\n\n⚠️ _Stok akun habis! Tidak ada akun yang tersedia._'
      }
    } else if (product.type === 'digital') {
      if (product.downloadUrl) {
        updateData.downloadLink = product.downloadUrl
        deliveryInfo = `\n\n📥 *Download Link:* ${escapeMd(product.downloadUrl)}`
      } else {
        deliveryInfo = '\n\n⚠️ _Download URL belum dikonfigurasi._'
      }
    }
  }

  await db.order.update({ where: { id: orderId }, data: updateData })

  const variant = await db.variant.findUnique({ where: { id: order.variantId }, select: { name: true, price: true } })

  const newMsg = `
✅ *TRANSAKSI DI-APPROVE* ✅

📋 *Kode:* \`${escapeMd(order.transactionCode)}\`
👤 *Customer:* ${escapeMd(order.customerName)}
📱 *WhatsApp:* ${escapeMd(order.customerPhone)}
📦 *Produk:* ${escapeMd(product?.name || '-')}
🏷️ *Varian:* ${escapeMd(variant?.name || '-')}
💰 *Total:* ${variant ? formatPrice(variant.price) : '-'}

🟡 Pending ➡️ 🟢 Sukses${deliveryInfo}

🕐 *Approved:* ${formatDate(new Date())}
`.trim()

  await editMessageText(chatId, messageId, newMsg, {
    reply_markup: {
      inline_keyboard: [
        [{ text: '✅ Approved', callback_data: 'noop' }, { text: '🏠 Menu', callback_data: 'cmd:start' }],
      ],
    },
  })
}

// ---- REJECT ----
async function handleReject(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const messageId = message.message_id
  const orderId = data.replace('reject:', '')

  await answerCallbackQuery(callbackQuery.id, '⏳ Menolak transaksi...')

  const order = await db.order.findUnique({ where: { id: orderId } })
  if (!order) { await answerCallbackQuery(callbackQuery.id, '❌ Transaksi tidak ditemukan'); return }
  if (order.status === 'cancelled') { await answerCallbackQuery(callbackQuery.id, '❌ Sudah ditolak sebelumnya'); return }
  if (order.status === 'success') { await answerCallbackQuery(callbackQuery.id, '❌ Sudah sukses, tidak bisa ditolak'); return }

  // Release assigned account if any
  if (order.accountEmail) {
    await db.accountStock.updateMany({
      where: { orderId: order.id },
      data: { isUsed: false, orderId: null },
    })
  }

  await db.order.update({ where: { id: orderId }, data: { status: 'cancelled', accountEmail: null, accountPassword: null, accountInfo: null, downloadLink: null } })

  const product = await db.product.findUnique({ where: { id: order.productId }, select: { name: true } })
  const variant = await db.variant.findUnique({ where: { id: order.variantId }, select: { name: true, price: true } })

  const prevStatus = getStatusEmoji(order.status) + ' ' + getStatusLabel(order.status)
  const newMsg = `
❌ *TRANSAKSI DITOLAK* ❌

📋 *Kode:* \`${escapeMd(order.transactionCode)}\`
👤 *Customer:* ${escapeMd(order.customerName)}
📦 *Produk:* ${escapeMd(product?.name || '-')}
💰 *Total:* ${variant ? formatPrice(variant.price) : '-'}

${prevStatus} ➡️ 🔴 Dibatalkan

🕐 *Rejected:* ${formatDate(new Date())}
`.trim()

  await editMessageText(chatId, messageId, newMsg, {
    reply_markup: {
      inline_keyboard: [
        [{ text: '❌ Rejected', callback_data: 'noop' }, { text: '🏠 Menu', callback_data: 'cmd:start' }],
      ],
    },
  })
}

// ---- DETAIL ----
async function handleDetail(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const orderId = data.replace('detail:', '')

  await answerCallbackQuery(callbackQuery.id, '📋 Mengambil detail...')

  const details = await getOrderWithDetails(orderId)
  if (!details) { await sendMessage(chatId, '❌ Detail transaksi tidak ditemukan.'); return }

  const msg = buildOrderDetailMessage(details)
  let keyboard: InlineKeyboardMarkup
  if (details.order.status === 'pending' || details.order.status === 'processing') {
    keyboard = {
      inline_keyboard: [
        [{ text: '✅ Approve', callback_data: `approve:${orderId}` }, { text: '❌ Reject', callback_data: `reject:${orderId}` }],
        [{ text: '🏠 Menu', callback_data: 'cmd:start' }],
      ],
    }
  } else {
    keyboard = { inline_keyboard: [[{ text: '🏠 Menu', callback_data: 'cmd:start' }]] }
  }

  if (details.product?.imageUrl) {
    await sendPhoto(chatId, details.product.imageUrl, msg, { reply_markup: keyboard })
  } else {
    await sendMessage(chatId, msg, { reply_markup: keyboard })
  }
}

// ---- USER DETAIL CALLBACK ----
async function handleUserDetailCallback(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const username = data.replace('user_detail:', '')
  await answerCallbackQuery(callbackQuery.id, '👤 Mengambil data user...')
  await handleUserDetail(chatId, username)
}

// ---- COMMAND CALLBACK ----
async function handleCommandCallback(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const command = data.replace('cmd:', '')

  await answerCallbackQuery(callbackQuery.id, `⚡ Menjalankan /${command}...`)

  try {
    switch (command) {
      case 'start': await handleStart(chatId); break
      case 'dashboard': await handleDashboard(chatId); break
      case 'revenue': await handleRevenue(chatId); break
      case 'transaksi': await handleTransaksi(chatId); break
      case 'transaksi_pending': await handleTransaksiByStatus(chatId, 'pending'); break
      case 'transaksi_sukses': await handleTransaksiByStatus(chatId, 'success'); break
      case 'transaksi_dibatalkan': await handleTransaksiByStatus(chatId, 'cancelled'); break
      case 'cek_transaksi_prompt': await handleCekTransaksiPrompt(chatId); break
      case 'users': await handleUsers(chatId); break
      case 'produk': await handleProduk(chatId); break
      case 'stok': await handleStok(chatId); break
      case 'help': await handleHelp(chatId); break
      default: await sendMessage(chatId, '❓ Command tidak dikenali. Ketik /start untuk menu utama.')
    }
  } catch (error) {
    console.error(`[BOT] Error in command callback ${command}:`, error)
    await sendMessage(chatId, '❌ Terjadi error. Silakan coba lagi.').catch(() => {})
  }
}

// ============================================================
// POLLING LOOP
// ============================================================
async function deleteWebhook(): Promise<boolean> {
  const s = await getTelegramSettings()
  if (!s) return false
  try {
    const url = `${TELEGRAM_API_BASE}${s.botToken}/deleteWebhook`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ drop_pending_updates: false }),
    })
    const data = await res.json()
    if (data.ok) { console.log('[BOT] ✅ Webhook deleted'); return true }
    console.error('[BOT] Failed to delete webhook:', data.description)
    return false
  } catch (error) {
    console.error('[BOT] Error deleting webhook:', error)
    return false
  }
}

async function getUpdates(): Promise<any[]> {
  const s = await getTelegramSettings()
  if (!s) return []

  const url = `${TELEGRAM_API_BASE}${s.botToken}/getUpdates`
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), (POLL_TIMEOUT + 10) * 1000)

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        offset: lastUpdateId + 1,
        timeout: POLL_TIMEOUT,
        allowed_updates: ['message', 'callback_query'],
      }),
      signal: controller.signal,
    })
    clearTimeout(timeout)

    const data = await res.json()
    if (!data.ok) {
      console.error('[BOT] getUpdates error:', data.description || data)
      return []
    }
    return data.result || []
  } catch (error: any) {
    if (error.name === 'AbortError') return [] // Normal for long polling timeout
    console.error('[BOT] getUpdates failed:', error.message || error)
    return []
  }
}

async function processUpdate(update: any): Promise<void> {
  // Update the last update ID
  if (update.update_id && update.update_id > lastUpdateId) {
    lastUpdateId = update.update_id
  }

  if (update.message) {
    const { chat, text, from } = update.message
    if (text && chat?.id) {
      await handleCommand(chat.id, text, from)
    }
  } else if (update.callback_query) {
    await handleCallbackQuery(update.callback_query)
  }
}

async function pollLoop(): Promise<void> {
  if (isPolling) return
  isPolling = true

  console.log('[BOT] 🚀 Starting polling loop...')

  // Delete webhook first (can't use both webhook + polling)
  await deleteWebhook()

  while (isPolling) {
    try {
      const updates = await getUpdates()
      consecutiveErrors = 0

      for (const update of updates) {
        await processUpdate(update)
      }
    } catch (error) {
      consecutiveErrors++
      console.error(`[BOT] Polling error (${consecutiveErrors}/${MAX_CONSECUTIVE_ERRORS}):`, error)

      if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
        console.error('[BOT] ❌ Too many consecutive errors, stopping poll loop')
        isPolling = false
        break
      }

      await new Promise(resolve => setTimeout(resolve, POLL_RETRY_DELAY))
    }
  }

  console.log('[BOT] Polling loop stopped')
}

// ============================================================
// HTTP SERVER (for health checks, restart, reload settings)
// ============================================================
const server = createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://localhost:${BOT_SERVICE_PORT}`)

  // Health check endpoint
  if (url.pathname === '/health' && req.method === 'GET') {
    const uptime = Math.floor((Date.now() - botStartTime) / 1000)
    const hours = Math.floor(uptime / 3600)
    const minutes = Math.floor((uptime % 3600) / 60)

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      status: isPolling ? 'running' : 'stopped',
      uptime: `${hours}h ${minutes}m`,
      uptimeSeconds: uptime,
      messagesProcessed: totalMessagesProcessed,
      callbacksProcessed: totalCallbacksProcessed,
      lastActivity: lastActivityTime ? formatDate(lastActivityTime) : 'none',
      consecutiveErrors,
      lastUpdateId,
    }))
    return
  }

  // Restart polling endpoint
  if (url.pathname === '/restart' && req.method === 'POST') {
    console.log('[BOT] 🔄 Restarting polling...')
    isPolling = false
    setTimeout(async () => {
      await pollLoop()
    }, 1000)

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ status: 'restarting', message: 'Polling will restart in 1 second' }))
    return
  }

  // Reload settings endpoint
  if (url.pathname === '/reload-settings' && req.method === 'POST') {
    console.log('[BOT] 🔄 Reloading settings...')
    invalidateSettingsCache()
    const newSettings = await getTelegramSettings(true)

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({
      status: 'reloaded',
      configured: !!newSettings,
      chatId: newSettings?.chatId || null,
    }))
    return
  }

  // Send notification endpoint (called by website)
  if (url.pathname === '/notify' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => { body += chunk })
    req.on('end', async () => {
      try {
        const data = JSON.parse(body)
        const s = await getTelegramSettings()
        if (!s) {
          res.writeHead(503, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ error: 'Bot not configured' }))
          return
        }

        // Support sending a custom message
        if (data.message) {
          const sent = await sendMessage(s.chatId, data.message, {
            reply_markup: data.reply_markup,
          })
          res.writeHead(200, { 'Content-Type': 'application/json' })
          res.end(JSON.stringify({ sent }))
          return
        }

        res.writeHead(400, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'No message provided' }))
      } catch (error) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Invalid JSON' }))
      }
    })
    return
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ error: 'Not found' }))
})

// ============================================================
// STARTUP
// ============================================================
async function startBot(): Promise<void> {
  console.log('========================================')
  console.log('🤖 Telegram Bot Service - Digital Store')
  console.log('========================================')
  console.log(`Port: ${BOT_SERVICE_PORT}`)
  console.log(`Poll Timeout: ${POLL_TIMEOUT}s`)
  console.log(`Started: ${formatDate(new Date())}`)
  console.log('========================================')

  // Start HTTP server
  server.listen(BOT_SERVICE_PORT, () => {
    console.log(`[HTTP] Server listening on port ${BOT_SERVICE_PORT}`)
    console.log(`[HTTP] Endpoints: /health, /restart, /reload-settings, /notify`)
  })

  // Check settings
  const s = await getTelegramSettings(true)
  if (!s) {
    console.log('[BOT] ⚠️  Telegram settings not configured yet')
    console.log('[BOT] ⚠️  Configure Bot Token & Chat ID in admin panel, then restart')
    console.log('[BOT] ⚠️  Waiting for settings...')
  } else {
    console.log(`[BOT] ✅ Bot configured for Chat ID: ${s.chatId}`)
  }

  // Start polling
  await pollLoop()

  // If polling stopped due to errors, try to restart after a delay
  // Also periodically check for settings changes
  setInterval(async () => {
    if (!isPolling) {
      const s = await getTelegramSettings(true)
      if (s) {
        console.log('[BOT] 🔄 Attempting to restart polling...')
        consecutiveErrors = 0
        await pollLoop()
      }
    }
  }, 30000) // Check every 30 seconds
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n[BOT] 🛑 Shutting down gracefully...')
  isPolling = false
  server.close()
  process.exit(0)
})

process.on('SIGTERM', () => {
  console.log('\n[BOT] 🛑 Received SIGTERM, shutting down...')
  isPolling = false
  server.close()
  process.exit(0)
})

// Start!
startBot().catch(console.error)
