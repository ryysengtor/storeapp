import { PrismaClient } from '@prisma/client'

const db = new PrismaClient({
  log: ['error'],
})

// ======== CONFIG ========
const BOT_POLL_PORT = 3002
const POLL_TIMEOUT = 35 // seconds for long polling
const POLL_RETRY_DELAY = 3000 // ms to wait before retrying after error
const MAX_CONSECUTIVE_ERRORS = 10
const SETTINGS_CACHE_MS = 15000 // Cache settings for 15 seconds (shorter for faster updates)
const TELEGRAM_API_BASE = 'https://api.telegram.org/bot'

// ======== TYPES ========
interface TelegramSettings {
  botToken: string
  chatId: string
}

interface InlineKeyboardButton {
  text: string
  callback_data: string
}

interface InlineKeyboardMarkup {
  inline_keyboard: InlineKeyboardButton[][]
}

// ======== STATE ========
let lastUpdateId = 0
let isRunning = false
let isPolling = false
let settings: TelegramSettings | null = null
let settingsLastFetched = 0
let consecutiveErrors = 0
let botStartTime = Date.now()
let totalMessagesProcessed = 0
let totalCallbacksProcessed = 0
let lastActivityTime: Date | null = null

// ======== MARKDOWN ESCAPE ========
// Escape special Markdown characters for Telegram MarkdownV2
function escapeMarkdown(text: string): string {
  if (!text) return ''
  return text.replace(/([_*\[\]()~`>#+\-=|{}.!\\])/g, '\\$1')
}

// Escape for Markdown (v1) - only escape backticks, asterisks, underscores
function escapeMd(text: string): string {
  if (!text) return ''
  return text
    .replace(/\\/g, '\\\\')
    .replace(/\*/g, '\\*')
    .replace(/_/g, '\\_')
    .replace(/`/g, '\\`')
    .replace(/\[/g, '\\[')
}

// Safe truncate to avoid Telegram message length limits (4096 chars)
function safeTruncate(text: string, maxLen = 4000): string {
  if (text.length <= maxLen) return text
  return text.substring(0, maxLen - 20) + '\n\n... (truncated)'
}

// ======== DATABASE HELPERS ========
async function getTelegramSettings(forceRefresh = false): Promise<TelegramSettings | null> {
  const now = Date.now()
  if (!forceRefresh && settings && now - settingsLastFetched < SETTINGS_CACHE_MS) {
    return settings
  }

  try {
    const result = await db.setting.findMany({
      where: { key: { in: ['telegramBotToken', 'telegramChatId'] } },
    })

    const obj: Record<string, string> = {}
    for (const s of result) {
      obj[s.key] = s.value
    }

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

// ======== TELEGRAM API ========
async function telegramAPI(method: string, body?: Record<string, unknown>): Promise<any> {
  const s = await getTelegramSettings()
  if (!s) return null

  const url = `${TELEGRAM_API_BASE}${s.botToken}/${method}`
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000) // 30s timeout

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
    clearTimeout(timeout)

    const data = await res.json()
    if (!data.ok) {
      console.error(`[TG API] ${method} error:`, data.description || data)
    }
    return data
  } catch (error: any) {
    if (error.name === 'AbortError') {
      console.error(`[TG API] ${method} timed out`)
    } else {
      console.error(`[TG API] ${method} failed:`, error.message || error)
    }
    return null
  }
}

async function sendMessage(
  chatId: string | number,
  text: string,
  options?: {
    parse_mode?: string
    reply_markup?: InlineKeyboardMarkup
    disable_web_page_preview?: boolean
  }
): Promise<boolean> {
  // Truncate message if too long
  const safeText = safeTruncate(text)

  const result = await telegramAPI('sendMessage', {
    chat_id: chatId,
    text: safeText,
    parse_mode: options?.parse_mode || 'Markdown',
    disable_web_page_preview: options?.disable_web_page_preview ?? true,
    ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
  })

  if (!result?.ok && result?.description?.includes('parse')) {
    // If Markdown parsing fails, try sending as plain text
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
  options?: {
    reply_markup?: InlineKeyboardMarkup
  }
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
    // If Markdown fails, try without parse_mode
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
  await telegramAPI('answerCallbackQuery', {
    callback_query_id: callbackQueryId,
    text: text || '',
  })
}

async function editMessageText(
  chatId: string | number,
  messageId: number,
  text: string,
  options?: {
    parse_mode?: string
    reply_markup?: InlineKeyboardMarkup
  }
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
    // If Markdown fails, try as plain text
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

// ======== FORMATTING HELPERS ========
function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

function formatDate(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr
  return date.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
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

// ======== ORDER HELPERS ========
async function getOrderWithDetails(orderId: string) {
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { id: true, username: true } },
    },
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

function buildOrderDetailMessage(data: {
  order: any
  product: any
  variant: any
  category: any
}): string {
  const { order, product, variant, category } = data
  const statusEmoji = getStatusEmoji(order.status)
  const statusLabel = getStatusLabel(order.status)
  const productType = product?.type === 'premium' ? '📱 Aplikasi Premium' : '💻 Produk Digital'

  // Escape user-provided fields to prevent Markdown errors
  const safeName = escapeMd(order.customerName || '-')
  const safeUsername = escapeMd(order.user?.username || '-')
  const safePhone = escapeMd(order.customerPhone || '-')
  const safeProductName = escapeMd(product?.name || '-')
  const safeCategoryName = escapeMd(category?.name || '-')
  const safeVariantName = escapeMd(variant?.name || '-')
  const safePaymentMethod = escapeMd(order.paymentMethod || '-')
  const safeTrxCode = escapeMd(order.transactionCode || '-')

  let msg = `
${statusEmoji} *DETAIL TRANSAKSI* ${statusEmoji}

📋 *Kode:* \`${safeTrxCode}\`
📊 *Status:* ${statusEmoji} ${statusLabel}

👤 *Customer:*
   Nama: ${safeName}
   Username: ${safeUsername}
   WhatsApp: ${safePhone}

📦 *Produk:*
   Nama: ${safeProductName}
   Kategori: ${safeCategoryName}
   Tipe: ${productType}
   Varian: ${safeVariantName}

💳 *Pembayaran:*
   Metode: ${safePaymentMethod}
   Total: ${variant ? formatPrice(variant.price) : '-'}
`.trim()

  if (order.status === 'success' && order.accountEmail) {
    const safeEmail = escapeMd(order.accountEmail)
    const safePassword = escapeMd(order.accountPassword || '-')
    msg += `\n\n🔑 *Akun Dikirim:*
   Email: \`${safeEmail}\`
   Password: \`${safePassword}\``
    if (order.accountInfo) {
      msg += `\n   Info: ${escapeMd(order.accountInfo)}`
    }
  }

  if (order.status === 'success' && order.downloadLink) {
    msg += `\n\n📥 *Download:* ${escapeMd(order.downloadLink)}`
  }

  msg += `\n\n🕐 *Waktu:* ${formatDate(order.createdAt)}`

  return msg
}

function buildPendingOrderMessage(data: {
  order: any
  product: any
  variant: any
  category: any
}): string {
  const { order, product, variant, category } = data

  const safeName = escapeMd(order.customerName || '-')
  const safeUsername = escapeMd(order.user?.username || '-')
  const safePhone = escapeMd(order.customerPhone || '-')
  const safeProductName = escapeMd(product?.name || '-')
  const safeCategoryName = escapeMd(category?.name || '-')
  const safeVariantName = escapeMd(variant?.name || '-')
  const safePaymentMethod = escapeMd(order.paymentMethod || '-')
  const safeTrxCode = escapeMd(order.transactionCode || '-')

  return `
🟡 *TRANSAKSI BARU - MENUNGGU ACC* 🟡

📋 *Kode:* \`${safeTrxCode}\`

👤 *Customer:*
   Nama: ${safeName}
   Username: ${safeUsername}
   WhatsApp: ${safePhone}

📦 *Produk:*
   Nama: ${safeProductName}
   Kategori: ${safeCategoryName}
   Varian: ${safeVariantName}

💳 *Pembayaran:*
   Metode: ${safePaymentMethod}
   Total: ${variant ? formatPrice(variant.price) : '-'}

🕐 *Waktu:* ${formatDate(order.createdAt)}
`.trim()
}

// ======== MAIN MENU KEYBOARD ========
function buildMainMenuKeyboard(): InlineKeyboardMarkup {
  return {
    inline_keyboard: [
      [
        { text: '🔍 Cek Transaksi', callback_data: 'cmd:cek_transaksi_prompt' },
        { text: '👥 Cek User', callback_data: 'cmd:users' },
      ],
      [
        { text: '🟡 Transaksi Pending', callback_data: 'cmd:transaksi_pending' },
        { text: '🟢 Transaksi Sukses', callback_data: 'cmd:transaksi_sukses' },
      ],
      [
        { text: '📊 Dashboard', callback_data: 'cmd:dashboard' },
        { text: '📦 Produk', callback_data: 'cmd:produk' },
      ],
      [
        { text: '📦 Semua Transaksi', callback_data: 'cmd:transaksi' },
        { text: '❓ Help', callback_data: 'cmd:help' },
      ],
    ],
  }
}

// ======== COMMAND HANDLERS ========
async function handleCommand(chatId: number, text: string, fromUser: any): Promise<void> {
  // Verify this is the admin chat
  const s = await getTelegramSettings()
  if (!s) {
    await sendMessage(chatId, '⛔ Bot belum dikonfigurasi. Silakan atur Bot Token dan Chat ID di admin panel.')
    return
  }
  if (String(chatId) !== String(s.chatId)) {
    await sendMessage(chatId, '⛔ Akses ditolak. Bot ini hanya untuk admin.')
    return
  }

  const parts = text.trim().split(/\s+/)
  const command = parts[0].toLowerCase().replace(/@.*$/, '') // Remove @botname suffix
  const args = parts.slice(1)

  lastActivityTime = new Date()
  console.log(`[BOT] Executing command: ${command} from user ${fromUser?.username || fromUser?.id}`)

  try {
    switch (command) {
      case '/start':
        await handleStart(chatId, fromUser)
        break
      case '/help':
        await handleHelp(chatId)
        break
      case '/transaksi':
        await handleTransaksi(chatId)
        break
      case '/transaksi_pending':
        await handleTransaksiByStatus(chatId, 'pending')
        break
      case '/transaksi_sukses':
        await handleTransaksiByStatus(chatId, 'success')
        break
      case '/cek_transaksi':
        await handleCekTransaksi(chatId, args[0])
        break
      case '/users':
        await handleUsers(chatId)
        break
      case '/user_detail':
        await handleUserDetail(chatId, args[0])
        break
      case '/dashboard':
        await handleDashboard(chatId)
        break
      case '/produk':
        await handleProduk(chatId)
        break
      default:
        await sendMessage(chatId, `❓ Command tidak dikenali: *${escapeMd(command)}*\n\nKetik /start untuk melihat menu utama atau /help untuk daftar command.`, { parse_mode: 'Markdown' })
    }
  } catch (error) {
    console.error(`[BOT] Error handling command ${command}:`, error)
    await sendMessage(chatId, `❌ Terjadi error saat memproses command. Silakan coba lagi.\n\nError: ${error instanceof Error ? error.message : 'Unknown error'}`).catch(() => {})
  }
}

async function handleStart(chatId: number, fromUser?: any): Promise<void> {
  const username = fromUser?.first_name || fromUser?.username || 'Admin'

  const keyboard = buildMainMenuKeyboard()

  await sendMessage(
    chatId,
    `🤖 *Digital Store - Admin Bot*

Selamat datang, *${escapeMd(username)}!* 👋

Bot ini adalah pusat kontrol admin untuk mengelola toko digital langsung dari Telegram.

⚡ *Fitur Utama:*
• ✅ ACC/Reject transaksi langsung
• 🔍 Cek detail transaksi
• 👥 Lihat daftar user
• 📊 Dashboard statistik

👇 Gunakan tombol di bawah untuk memulai:`,
    { reply_markup: keyboard }
  )
}

async function handleHelp(chatId: number): Promise<void> {
  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '🏠 Menu Utama', callback_data: 'cmd:start' },
      ],
    ],
  }

  await sendMessage(
    chatId,
    `📖 *DAFTAR COMMAND*

📦 *Transaksi:*
/transaksi - Lihat transaksi terbaru
/transaksi\\_pending - Lihat transaksi pending
/transaksi\\_sukses - Lihat transaksi sukses
/cek\\_transaksi <kode> - Cek detail transaksi

👥 *User:*
/users - Lihat daftar user
/user\\_detail <username> - Detail user

📊 *Lainnya:*
/dashboard - Statistik dashboard
/produk - Daftar produk
/help - Bantuan

💡 *Tips:*
• Gunakan tombol inline untuk navigasi cepat
• Klik ✅ Approve atau ❌ Reject pada notifikasi transaksi
• Command bisa juga diakses via tombol di /start`,
    { parse_mode: 'Markdown', reply_markup: keyboard }
  )
}

async function handleTransaksi(chatId: number): Promise<void> {
  const orders = await db.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: { user: { select: { username: true } } },
  })

  if (orders.length === 0) {
    await sendMessage(chatId, '📦 Belum ada transaksi.')
    return
  }

  // Enrich with product/variant info
  const enriched = await Promise.all(
    orders.map(async (order) => {
      const product = await db.product.findUnique({
        where: { id: order.productId },
        select: { name: true, type: true },
      })
      const variant = await db.variant.findUnique({
        where: { id: order.variantId },
        select: { name: true, price: true },
      })
      return { ...order, product, variant }
    })
  )

  let msg = '📦 *TRANSAKSI TERBARU*\n\n'
  for (const order of enriched) {
    const emoji = getStatusEmoji(order.status)
    const label = getStatusLabel(order.status)
    const safeTrx = escapeMd(order.transactionCode)
    const safeName = escapeMd(order.customerName || '-')
    const safeProductName = escapeMd(order.product?.name || '-')
    msg += `${emoji} \`${safeTrx}\`\n`
    msg += `   ${safeProductName} • ${order.variant ? formatPrice(order.variant.price) : '-'}\n`
    msg += `   ${safeName} • ${emoji} ${label}\n`
    msg += `   ${formatDate(order.createdAt)}\n\n`
  }

  msg += `_Menampilkan ${orders.length} transaksi terbaru_`

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '🟡 Pending', callback_data: 'cmd:transaksi_pending' },
        { text: '🟢 Sukses', callback_data: 'cmd:transaksi_sukses' },
      ],
      [
        { text: '🏠 Menu', callback_data: 'cmd:start' },
      ],
    ],
  }

  await sendMessage(chatId, msg, { reply_markup: keyboard })
}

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
    const keyboard: InlineKeyboardMarkup = {
      inline_keyboard: [
        [
          { text: '🏠 Menu', callback_data: 'cmd:start' },
          { text: '📦 Semua', callback_data: 'cmd:transaksi' },
        ],
      ],
    }
    await sendMessage(chatId, `${statusEmoji} Tidak ada transaksi dengan status *${statusLabel}*.`, { reply_markup: keyboard })
    return
  }

  // For pending orders, show each with inline action buttons
  for (const order of orders) {
    const details = await getOrderWithDetails(order.id)
    if (!details) continue

    const msg = buildPendingOrderMessage(details)
    let keyboard: InlineKeyboardMarkup | undefined

    if (status === 'pending') {
      keyboard = {
        inline_keyboard: [
          [
            { text: '✅ Approve', callback_data: `approve:${order.id}` },
            { text: '❌ Reject', callback_data: `reject:${order.id}` },
          ],
          [
            { text: '📋 Detail', callback_data: `detail:${order.id}` },
          ],
        ],
      }
    } else if (status === 'processing') {
      keyboard = {
        inline_keyboard: [
          [
            { text: '✅ ACC / Sukses', callback_data: `approve:${order.id}` },
            { text: '❌ Reject', callback_data: `reject:${order.id}` },
          ],
        ],
      }
    }

    // Send with product image if available
    if (details.product?.imageUrl) {
      await sendPhoto(chatId, details.product.imageUrl, msg, { reply_markup: keyboard })
    } else {
      await sendMessage(chatId, msg, { reply_markup: keyboard })
    }
  }

  // Send summary with navigation
  const summaryKeyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '🏠 Menu', callback_data: 'cmd:start' },
        { text: '📦 Semua', callback_data: 'cmd:transaksi' },
      ],
    ],
  }

  await sendMessage(chatId, `${statusEmoji} Menampilkan ${orders.length} transaksi *${statusLabel}*.`, { reply_markup: summaryKeyboard })
}

async function handleCekTransaksi(chatId: number, code?: string): Promise<void> {
  if (!code) {
    await sendMessage(chatId, '❌ Format: `/cek_transaksi TRX-XXXXXXXX`\n\nContoh: `/cek_transaksi TRX-1A2B3C4D`')
    return
  }

  const order = await db.order.findUnique({
    where: { transactionCode: code.toUpperCase() },
    include: { user: { select: { username: true } } },
  })

  if (!order) {
    await sendMessage(chatId, `❌ Transaksi dengan kode \`${escapeMd(code)}\` tidak ditemukan.`)
    return
  }

  const details = await getOrderWithDetails(order.id)
  if (!details) return

  const msg = buildOrderDetailMessage(details)

  let keyboard: InlineKeyboardMarkup | undefined
  if (order.status === 'pending' || order.status === 'processing') {
    keyboard = {
      inline_keyboard: [
        [
          { text: '✅ Approve', callback_data: `approve:${order.id}` },
          { text: '❌ Reject', callback_data: `reject:${order.id}` },
        ],
        [
          { text: '🏠 Menu', callback_data: 'cmd:start' },
        ],
      ],
    }
  } else {
    keyboard = {
      inline_keyboard: [
        [
          { text: '🏠 Menu', callback_data: 'cmd:start' },
        ],
      ],
    }
  }

  if (details.product?.imageUrl) {
    await sendPhoto(chatId, details.product.imageUrl, msg, { reply_markup: keyboard })
  } else {
    await sendMessage(chatId, msg, { reply_markup: keyboard })
  }
}

async function handleUsers(chatId: number): Promise<void> {
  const users = await db.user.findMany({
    orderBy: { createdAt: 'desc' },
    take: 20,
  })

  if (users.length === 0) {
    await sendMessage(chatId, '👥 Belum ada user terdaftar.')
    return
  }

  let msg = '👥 *DAFTAR USER*\n\n'
  for (const user of users) {
    const orderCount = await db.order.count({
      where: { userId: user.id },
    })
    msg += `👤 \`${escapeMd(user.username)}\`\n`
    msg += `   📦 ${orderCount} transaksi • Daftar: ${formatDate(user.createdAt)}\n\n`
  }

  msg += `_Menampilkan ${users.length} user terbaru_`

  const buttons: InlineKeyboardButton[][] = []
  for (const user of users.slice(0, 8)) {
    buttons.push([{ text: `👤 ${user.username}`, callback_data: `user_detail:${user.username}` }])
  }
  buttons.push([{ text: '🏠 Menu', callback_data: 'cmd:start' }])

  const keyboard: InlineKeyboardMarkup = { inline_keyboard: buttons }

  await sendMessage(chatId, msg, { reply_markup: keyboard })
}

async function handleUserDetail(chatId: number, username?: string): Promise<void> {
  if (!username) {
    await sendMessage(chatId, '❌ Format: `/user_detail <username>`\n\nContoh: `/user_detail john123`')
    return
  }

  const user = await db.user.findUnique({
    where: { username },
  })

  if (!user) {
    await sendMessage(chatId, `❌ User \`${escapeMd(username)}\` tidak ditemukan.`)
    return
  }

  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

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
      const product = await db.product.findUnique({
        where: { id: order.productId },
        select: { name: true },
      })
      const variant = await db.variant.findUnique({
        where: { id: order.variantId },
        select: { price: true },
      })
      const emoji = getStatusEmoji(order.status)
      msg += `\n${emoji} \`${escapeMd(order.transactionCode)}\``
      msg += `\n   ${escapeMd(product?.name || '-')} • ${variant ? formatPrice(variant.price) : '-'} • ${getStatusLabel(order.status)}`
      if (order.status === 'success' && variant) {
        totalSpent += variant.price
      }
    }
    if (totalSpent > 0) {
      msg += `\n\n💰 *Total Belanja Sukses:* ${formatPrice(totalSpent)}`
    }
  }

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '🏠 Menu', callback_data: 'cmd:start' },
        { text: '👥 Users', callback_data: 'cmd:users' },
      ],
    ],
  }

  await sendMessage(chatId, msg, { reply_markup: keyboard })
}

async function handleDashboard(chatId: number): Promise<void> {
  const [
    totalProducts,
    totalOrders,
    totalUsers,
    pendingOrders,
    processingOrders,
    successOrders,
    cancelledOrders,
  ] = await Promise.all([
    db.product.count(),
    db.order.count(),
    db.user.count(),
    db.order.count({ where: { status: 'pending' } }),
    db.order.count({ where: { status: 'processing' } }),
    db.order.count({ where: { status: 'success' } }),
    db.order.count({ where: { status: 'cancelled' } }),
  ])

  const msg = `
📊 *DASHBOARD STATISTIK*

📦 *Produk:* ${totalProducts}
👥 *Users:* ${totalUsers}
🛒 *Total Pesanan:* ${totalOrders}

📋 *Status Pesanan:*
🟡 Pending: ${pendingOrders}
🔵 Diproses: ${processingOrders}
🟢 Sukses: ${successOrders}
🔴 Dibatalkan: ${cancelledOrders}

_Updated: ${formatDate(new Date())}_
`.trim()

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '🟡 Pending', callback_data: 'cmd:transaksi_pending' },
        { text: '📦 Semua', callback_data: 'cmd:transaksi' },
      ],
      [
        { text: '🏠 Menu', callback_data: 'cmd:start' },
      ],
    ],
  }

  await sendMessage(chatId, msg, { reply_markup: keyboard })
}

async function handleProduk(chatId: number): Promise<void> {
  const products = await db.product.findMany({
    orderBy: { createdAt: 'desc' },
    take: 15,
    include: { category: { select: { name: true } } },
  })

  if (products.length === 0) {
    await sendMessage(chatId, '📦 Belum ada produk.')
    return
  }

  let msg = '📦 *DAFTAR PRODUK*\n\n'
  for (const product of products) {
    const variantCount = await db.variant.count({ where: { productId: product.id } })
    const typeEmoji = product.type === 'premium' ? '📱' : '💻'
    msg += `${typeEmoji} *${escapeMd(product.name)}*\n`
    msg += `   Kategori: ${escapeMd(product.category?.name || '-')} • ${variantCount} varian • ${product.type}\n\n`
  }

  msg += `_Menampilkan ${products.length} produk_`

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '🏠 Menu', callback_data: 'cmd:start' },
      ],
    ],
  }

  await sendMessage(chatId, msg, { reply_markup: keyboard })
}

async function handleCekTransaksiPrompt(chatId: number): Promise<void> {
  await sendMessage(
    chatId,
    '🔍 *CEK TRANSAKSI*\n\nKirim kode transaksi untuk mengecek status.\n\nFormat: `/cek_transaksi TRX-XXXXXXXX`\n\nContoh: `/cek_transaksi TRX-1A2B3C4D`',
    {
      reply_markup: {
        inline_keyboard: [
          [
            { text: '🏠 Menu', callback_data: 'cmd:start' },
          ],
        ],
      },
    }
  )
}

// ======== CALLBACK QUERY HANDLER ========
async function handleCallbackQuery(callbackQuery: any): Promise<void> {
  const { data, message, from } = callbackQuery
  const chatId = message?.chat?.id

  if (!data || !chatId) {
    await answerCallbackQuery(callbackQuery.id, '❌ Invalid callback')
    return
  }

  // Verify admin
  const s = await getTelegramSettings()
  if (!s || String(chatId) !== String(s.chatId)) {
    await answerCallbackQuery(callbackQuery.id, '⛔ Akses ditolak')
    return
  }

  lastActivityTime = new Date()
  totalCallbacksProcessed++
  console.log(`[BOT] Callback: ${data} from ${from?.username || from?.id}`)

  try {
    // Handle callback data
    if (data.startsWith('approve:')) {
      await handleApprove(callbackQuery)
    } else if (data.startsWith('reject:')) {
      await handleReject(callbackQuery)
    } else if (data.startsWith('detail:')) {
      await handleDetail(callbackQuery)
    } else if (data.startsWith('user_detail:')) {
      await handleUserDetailCallback(callbackQuery)
    } else if (data.startsWith('cmd:')) {
      await handleCommandCallback(callbackQuery)
    } else if (data === 'noop') {
      await answerCallbackQuery(callbackQuery.id, '✅ Action sudah dilakukan')
    } else {
      await answerCallbackQuery(callbackQuery.id, '❓ Unknown action')
    }
  } catch (error) {
    console.error('[BOT] Error handling callback:', error)
    await answerCallbackQuery(callbackQuery.id, '❌ Terjadi error').catch(() => {})
  }
}

async function handleApprove(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const messageId = message.message_id
  const orderId = data.replace('approve:', '')

  await answerCallbackQuery(callbackQuery.id, '⏳ Memproses approve...')

  // Check current status
  const order = await db.order.findUnique({ where: { id: orderId } })
  if (!order) {
    await answerCallbackQuery(callbackQuery.id, '❌ Transaksi tidak ditemukan')
    return
  }

  if (order.status === 'success') {
    await answerCallbackQuery(callbackQuery.id, '✅ Transaksi sudah di-approve sebelumnya')
    return
  }

  if (order.status === 'cancelled') {
    await answerCallbackQuery(callbackQuery.id, '❌ Transaksi sudah ditolak, tidak bisa di-approve')
    return
  }

  // Process the approval
  const product = await db.product.findUnique({ where: { id: order.productId } })
  const updateData: Record<string, unknown> = { status: 'success' }
  let deliveryInfo = ''

  if (product) {
    if (product.type === 'premium') {
      const availableAccount = await db.accountStock.findFirst({
        where: { productId: product.id, isUsed: false },
      })

      if (availableAccount) {
        await db.accountStock.update({
          where: { id: availableAccount.id },
          data: { isUsed: true, orderId: order.id },
        })
        updateData.accountEmail = availableAccount.email
        updateData.accountPassword = availableAccount.password
        updateData.accountInfo = availableAccount.info
        deliveryInfo = `\n\n🔑 *Akun Dikirim:*\n   Email: \`${escapeMd(availableAccount.email)}\`\n   Password: \`${escapeMd(availableAccount.password)}\``
        if (availableAccount.info) {
          deliveryInfo += `\n   Info: ${escapeMd(availableAccount.info)}`
        }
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

  // Update order
  await db.order.update({
    where: { id: orderId },
    data: updateData,
  })

  const variant = await db.variant.findUnique({
    where: { id: order.variantId },
    select: { name: true, price: true },
  })

  // Edit the original message
  const newMsg = `
✅ *TRANSAKSI DI-APPROVE* ✅

📋 *Kode:* \`${escapeMd(order.transactionCode)}\`
👤 *Customer:* ${escapeMd(order.customerName)}
📦 *Produk:* ${escapeMd(product?.name || '-')}
🏷️ *Varian:* ${escapeMd(variant?.name || '-')}
💰 *Total:* ${variant ? formatPrice(variant.price) : '-'}

🟡 Pending ➡️ 🟢 Sukses${deliveryInfo}

🕐 *Approved:* ${formatDate(new Date())}
`.trim()

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '✅ Approved', callback_data: 'noop' },
        { text: '🏠 Menu', callback_data: 'cmd:start' },
      ],
    ],
  }

  await editMessageText(chatId, messageId, newMsg, { reply_markup: keyboard })
}

async function handleReject(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const messageId = message.message_id
  const orderId = data.replace('reject:', '')

  await answerCallbackQuery(callbackQuery.id, '⏳ Menolak transaksi...')

  const order = await db.order.findUnique({ where: { id: orderId } })
  if (!order) {
    await answerCallbackQuery(callbackQuery.id, '❌ Transaksi tidak ditemukan')
    return
  }

  if (order.status === 'cancelled') {
    await answerCallbackQuery(callbackQuery.id, '❌ Transaksi sudah ditolak sebelumnya')
    return
  }

  if (order.status === 'success') {
    await answerCallbackQuery(callbackQuery.id, '❌ Transaksi sudah sukses, tidak bisa ditolak')
    return
  }

  // Update status to cancelled
  await db.order.update({
    where: { id: orderId },
    data: { status: 'cancelled' },
  })

  const product = await db.product.findUnique({
    where: { id: order.productId },
    select: { name: true },
  })
  const variant = await db.variant.findUnique({
    where: { id: order.variantId },
    select: { name: true, price: true },
  })

  // Edit the original message
  const newMsg = `
❌ *TRANSAKSI DITOLAK* ❌

📋 *Kode:* \`${escapeMd(order.transactionCode)}\`
👤 *Customer:* ${escapeMd(order.customerName)}
📦 *Produk:* ${escapeMd(product?.name || '-')}
💰 *Total:* ${variant ? formatPrice(variant.price) : '-'}

${getStatusEmoji(order.status)} ${getStatusLabel(order.status)} ➡️ 🔴 Dibatalkan

🕐 *Rejected:* ${formatDate(new Date())}
`.trim()

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '❌ Rejected', callback_data: 'noop' },
        { text: '🏠 Menu', callback_data: 'cmd:start' },
      ],
    ],
  }

  await editMessageText(chatId, messageId, newMsg, { reply_markup: keyboard })
}

async function handleDetail(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const orderId = data.replace('detail:', '')

  await answerCallbackQuery(callbackQuery.id, '📋 Mengambil detail...')

  const details = await getOrderWithDetails(orderId)
  if (!details) {
    await sendMessage(chatId, '❌ Detail transaksi tidak ditemukan.')
    return
  }

  const msg = buildOrderDetailMessage(details)

  let keyboard: InlineKeyboardMarkup | undefined
  if (details.order.status === 'pending' || details.order.status === 'processing') {
    keyboard = {
      inline_keyboard: [
        [
          { text: '✅ Approve', callback_data: `approve:${orderId}` },
          { text: '❌ Reject', callback_data: `reject:${orderId}` },
        ],
        [
          { text: '🏠 Menu', callback_data: 'cmd:start' },
        ],
      ],
    }
  } else {
    keyboard = {
      inline_keyboard: [
        [
          { text: '🏠 Menu', callback_data: 'cmd:start' },
        ],
      ],
    }
  }

  if (details.product?.imageUrl) {
    await sendPhoto(chatId, details.product.imageUrl, msg, { reply_markup: keyboard })
  } else {
    await sendMessage(chatId, msg, { reply_markup: keyboard })
  }
}

async function handleUserDetailCallback(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const username = data.replace('user_detail:', '')

  await answerCallbackQuery(callbackQuery.id, '👤 Mengambil data user...')
  await handleUserDetail(chatId, username)
}

async function handleCommandCallback(callbackQuery: any): Promise<void> {
  const { data, message } = callbackQuery
  const chatId = message.chat.id
  const command = data.replace('cmd:', '')

  await answerCallbackQuery(callbackQuery.id, `⚡ Menjalankan /${command}...`)

  try {
    switch (command) {
      case 'start':
        await handleStart(chatId)
        break
      case 'dashboard':
        await handleDashboard(chatId)
        break
      case 'transaksi':
        await handleTransaksi(chatId)
        break
      case 'transaksi_pending':
        await handleTransaksiByStatus(chatId, 'pending')
        break
      case 'transaksi_sukses':
        await handleTransaksiByStatus(chatId, 'success')
        break
      case 'cek_transaksi_prompt':
        await handleCekTransaksiPrompt(chatId)
        break
      case 'users':
        await handleUsers(chatId)
        break
      case 'produk':
        await handleProduk(chatId)
        break
      case 'help':
        await handleHelp(chatId)
        break
      default:
        await sendMessage(chatId, `❓ Command tidak dikenali. Ketik /start untuk menu utama.`)
    }
  } catch (error) {
    console.error(`[BOT] Error in command callback ${command}:`, error)
    await sendMessage(chatId, '❌ Terjadi error. Silakan coba lagi.').catch(() => {})
  }
}

// ======== POLLING LOOP ========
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
    if (data.ok) {
      console.log('[BOT] ✅ Webhook deleted successfully')
      return true
    } else {
      console.error('[BOT] Failed to delete webhook:', data.description)
      return false
    }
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
    const timeout = setTimeout(() => controller.abort(), (POLL_TIMEOUT + 10) * 1000) // Slightly longer than poll timeout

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
    if (data.ok && Array.isArray(data.result)) {
      return data.result
    }

    // If not ok, there might be a conflict (webhook is set)
    if (data.error_code === 409) {
      console.error('[BOT] Conflict detected! Trying to delete webhook...')
      await deleteWebhook()
    }

    return []
  } catch (error: any) {
    // AbortError is expected during long polling, not a real error
    if (error.name === 'AbortError') {
      return []
    }
    // For other errors, log and return empty
    console.error('[BOT] getUpdates error:', error.message || error)
    return []
  }
}

async function processUpdate(update: any): Promise<void> {
  try {
    if (update.message) {
      const { chat, text, from } = update.message
      if (text && text.startsWith('/')) {
        totalMessagesProcessed++
        console.log(`[BOT] Command from ${from?.username || from?.id}: ${text}`)
        await handleCommand(chat.id, text, from)
      } else if (text) {
        // Non-command message - could be a response to a prompt
        totalMessagesProcessed++
        console.log(`[BOT] Message from ${from?.username || from?.id}: ${text}`)
        // For now, treat non-command messages as potential transaction codes
        const trimmedText = text.trim().toUpperCase()
        if (trimmedText.startsWith('TRX-')) {
          await handleCekTransaksi(chat.id, trimmedText)
        } else {
          await sendMessage(chat.id, '❓ Ketik /start untuk melihat menu utama atau /help untuk bantuan.')
        }
      }
    }

    if (update.callback_query) {
      console.log(`[BOT] Callback: ${update.callback_query.data}`)
      await handleCallbackQuery(update.callback_query)
    }
  } catch (error) {
    console.error('[BOT] Error processing update:', error)
  }
}

async function pollLoop(): Promise<void> {
  if (!isRunning) return

  try {
    const updates = await getUpdates()

    // Reset error counter on successful poll
    consecutiveErrors = 0

    for (const update of updates) {
      if (update.update_id > lastUpdateId) {
        lastUpdateId = update.update_id
      }
      await processUpdate(update)
    }
  } catch (error) {
    consecutiveErrors++
    console.error(`[BOT] Poll error (${consecutiveErrors}/${MAX_CONSECUTIVE_ERRORS}):`, error)

    if (consecutiveErrors >= MAX_CONSECUTIVE_ERRORS) {
      console.error('[BOT] Too many consecutive errors. Resetting...')
      consecutiveErrors = 0
      // Force refresh settings
      invalidateSettingsCache()
    }

    // Wait longer before retrying after errors
    await new Promise(resolve => setTimeout(resolve, POLL_RETRY_DELAY))
    // Continue polling despite errors
  }

  // Schedule next poll immediately (the long polling itself acts as the delay)
  if (isRunning) {
    setImmediate(pollLoop)
  }
}

// ======== HEALTH CHECK SERVER ========
const healthServer = Bun.serve({
  port: BOT_POLL_PORT,
  async fetch(req) {
    const url = new URL(req.url)

    if (url.pathname === '/health') {
      const s = await getTelegramSettings()
      return Response.json({
        status: isRunning ? 'running' : 'stopped',
        isPolling,
        botConfigured: !!s,
        lastUpdateId,
        uptime: process.uptime(),
        totalMessagesProcessed,
        totalCallbacksProcessed,
        consecutiveErrors,
        lastActivityTime,
        botStartTime: new Date(botStartTime).toISOString(),
      })
    }

    if (url.pathname === '/notify' && req.method === 'POST') {
      // Internal endpoint to send notifications from the main app
      try {
        const body = await req.json()
        const { message, imageUrl, replyMarkup } = body

        const s = await getTelegramSettings()
        if (!s) {
          return Response.json({ success: false, error: 'Bot not configured' }, { status: 400 })
        }

        let success = false
        if (imageUrl) {
          success = await sendPhoto(s.chatId, imageUrl, message, {
            reply_markup: replyMarkup,
          })
        } else {
          success = await sendMessage(s.chatId, message, {
            reply_markup: replyMarkup,
          })
        }

        return Response.json({ success })
      } catch (error) {
        return Response.json({ success: false, error: String(error) }, { status: 500 })
      }
    }

    if (url.pathname === '/reload-settings' && req.method === 'POST') {
      // Force refresh settings cache
      invalidateSettingsCache()
      const s = await getTelegramSettings(true)
      return Response.json({
        success: true,
        configured: !!s,
        message: s ? 'Settings reloaded' : 'No settings found',
      })
    }

    if (url.pathname === '/restart' && req.method === 'POST') {
      // Restart the bot polling
      isRunning = false
      isPolling = false
      consecutiveErrors = 0
      invalidateSettingsCache()
      setTimeout(() => startBot(), 1000)
      return Response.json({ success: true, message: 'Restarting bot...' })
    }

    return Response.json({ error: 'Not found' }, { status: 404 })
  },
})

console.log(`[BOT] Health check server running on port ${BOT_POLL_PORT}`)

// ======== START BOT ========
async function startBot(): Promise<void> {
  console.log('[BOT] Starting Telegram Bot...')
  botStartTime = Date.now()

  // Wait for settings to be available
  let attempts = 0
  while (attempts < 30) {
    const s = await getTelegramSettings(true)
    if (s) {
      console.log('[BOT] Telegram settings found. Initializing...')
      break
    }
    console.log(`[BOT] Waiting for Telegram settings... (attempt ${attempts + 1}/30)`)
    attempts++
    await new Promise((resolve) => setTimeout(resolve, 5000))
  }

  const settings = await getTelegramSettings(true)
  if (!settings) {
    console.log('[BOT] No Telegram settings found after 150s. Starting in idle mode...')
    // Keep checking periodically
    const checkSettings = async () => {
      const s = await getTelegramSettings(true)
      if (s && !isRunning) {
        console.log('[BOT] Settings detected! Initializing bot...')
        await initializeBot()
      }
      if (!isRunning) {
        setTimeout(checkSettings, 10000)
      }
    }
    setTimeout(checkSettings, 10000)
    return
  }

  await initializeBot()
}

async function initializeBot(): Promise<void> {
  // Step 1: Delete any existing webhook (CRITICAL - getUpdates won't work if webhook is set)
  console.log('[BOT] Deleting any existing webhook...')
  await deleteWebhook()

  // Step 2: Wait a moment after deleting webhook
  await new Promise(resolve => setTimeout(resolve, 1000))

  // Step 3: Set bot commands
  console.log('[BOT] Setting bot commands...')
  await telegramAPI('setMyCommands', {
    commands: [
      { command: 'start', description: '🏠 Mulai bot & menu utama' },
      { command: 'help', description: '❓ Bantuan & daftar command' },
      { command: 'transaksi', description: '📦 Transaksi terbaru' },
      { command: 'transaksi_pending', description: '🟡 Transaksi pending' },
      { command: 'transaksi_sukses', description: '🟢 Transaksi sukses' },
      { command: 'cek_transaksi', description: '🔍 Cek transaksi by kode' },
      { command: 'users', description: '👥 Daftar user' },
      { command: 'user_detail', description: '👤 Detail user' },
      { command: 'dashboard', description: '📊 Statistik dashboard' },
      { command: 'produk', description: '📦 Daftar produk' },
    ],
  })

  // Step 4: Start polling
  isRunning = true
  isPolling = true
  console.log('[BOT] ✅ Telegram Bot is running and polling for updates!')
  pollLoop()
}

startBot()

// Keep the process alive
process.on('uncaughtException', (error) => {
  console.error('[BOT] Uncaught exception:', error)
  // Don't exit, try to recover
  if (isRunning) {
    console.log('[BOT] Attempting to continue polling...')
  }
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('[BOT] Unhandled rejection:', reason)
  // Don't exit, try to recover
})
