import { PrismaClient } from '@prisma/client'

const db = new PrismaClient()

// ======== CONFIG ========
const BOT_POLL_PORT = 3002
const POLL_INTERVAL = 2000 // 2 seconds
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
let settings: TelegramSettings | null = null
let settingsLastFetched = 0
const SETTINGS_CACHE_MS = 30000 // Cache settings for 30 seconds

// ======== DATABASE HELPERS ========
async function getTelegramSettings(): Promise<TelegramSettings | null> {
  const now = Date.now()
  if (settings && now - settingsLastFetched < SETTINGS_CACHE_MS) {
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

// ======== TELEGRAM API ========
async function telegramAPI(method: string, body?: Record<string, unknown>): Promise<any> {
  const s = await getTelegramSettings()
  if (!s) return null

  const url = `${TELEGRAM_API_BASE}${s.botToken}/${method}`
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    })
    const data = await res.json()
    if (!data.ok) {
      console.error(`[TG API] ${method} error:`, data.description)
    }
    return data
  } catch (error) {
    console.error(`[TG API] ${method} failed:`, error)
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
  const result = await telegramAPI('sendMessage', {
    chat_id: chatId,
    text,
    parse_mode: options?.parse_mode || 'Markdown',
    disable_web_page_preview: options?.disable_web_page_preview ?? true,
    ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
  })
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
  const result = await telegramAPI('sendPhoto', {
    chat_id: chatId,
    photo: photoUrl,
    caption: caption || '',
    parse_mode: 'Markdown',
    ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
  })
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
  const result = await telegramAPI('editMessageText', {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: options?.parse_mode || 'Markdown',
    ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
  })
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

  let msg = `
${statusEmoji} *DETAIL TRANSAKSI* ${statusEmoji}

📋 *Kode:* \`${order.transactionCode}\`
📊 *Status:* ${statusEmoji} ${statusLabel}

👤 *Customer:*
   Nama: ${order.customerName}
   Username: ${order.user?.username || '-'}
   WhatsApp: ${order.customerPhone}

📦 *Produk:*
   Nama: ${product?.name || '-'}
   Kategori: ${category?.name || '-'}
   Tipe: ${productType}
   Varian: ${variant?.name || '-'}

💳 *Pembayaran:*
   Metode: ${order.paymentMethod}
   Total: ${variant ? formatPrice(variant.price) : '-'}
`.trim()

  if (order.status === 'success' && order.accountEmail) {
    msg += `\n\n🔑 *Akun Dikirim:*
   Email: \`${order.accountEmail}\`
   Password: \`${order.accountPassword || '-'}\``
    if (order.accountInfo) {
      msg += `\n   Info: ${order.accountInfo}`
    }
  }

  if (order.status === 'success' && order.downloadLink) {
    msg += `\n\n📥 *Download:* ${order.downloadLink}`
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

  return `
🟡 *TRANSAKSI BARU - MENUNGGU ACC* 🟡

📋 *Kode:* \`${order.transactionCode}\`

👤 *Customer:*
   Nama: ${order.customerName}
   Username: ${order.user?.username || '-'}
   WhatsApp: ${order.customerPhone}

📦 *Produk:*
   Nama: ${product?.name || '-'}
   Kategori: ${category?.name || '-'}
   Varian: ${variant?.name || '-'}

💳 *Pembayaran:*
   Metode: ${order.paymentMethod}
   Total: ${variant ? formatPrice(variant.price) : '-'}

🕐 *Waktu:* ${formatDate(order.createdAt)}
`.trim()
}

// ======== COMMAND HANDLERS ========
async function handleCommand(chatId: number, text: string, fromUser: any): Promise<void> {
  // Verify this is the admin chat
  const s = await getTelegramSettings()
  if (!s) return
  if (String(chatId) !== String(s.chatId)) {
    await sendMessage(chatId, '⛔ Akses ditolak. Bot ini hanya untuk admin.')
    return
  }

  const parts = text.trim().split(/\s+/)
  const command = parts[0].toLowerCase()
  const args = parts.slice(1)

  switch (command) {
    case '/start':
      await handleStart(chatId)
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
      await sendMessage(chatId, `❓ Command tidak dikenali: *${command}*\n\nKetik /help untuk melihat daftar command.`, { parse_mode: 'Markdown' })
  }
}

async function handleStart(chatId: number): Promise<void> {
  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '📊 Dashboard', callback_data: 'cmd:dashboard' },
        { text: '📦 Transaksi', callback_data: 'cmd:transaksi' },
      ],
      [
        { text: '🟡 Pending', callback_data: 'cmd:transaksi_pending' },
        { text: '🟢 Sukses', callback_data: 'cmd:transaksi_sukses' },
      ],
      [
        { text: '👥 Users', callback_data: 'cmd:users' },
        { text: '📦 Produk', callback_data: 'cmd:produk' },
      ],
      [
        { text: '❓ Help', callback_data: 'cmd:help' },
      ],
    ],
  }

  await sendMessage(
    chatId,
    `🤖 *Digital Store - Admin Bot*

Selamat datang di pusat kontrol admin!

Bot ini memungkinkan Anda mengelola toko digital langsung dari Telegram.

⚡ *Fitur Utama:*
• ACC/Reject transaksi langsung
• Cek detail transaksi
• Lihat daftar user
• Dashboard statistik

Ketik /help atau gunakan tombol di bawah untuk memulai.`,
    { reply_markup: keyboard }
  )
}

async function handleHelp(chatId: number): Promise<void> {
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
    { parse_mode: 'Markdown' }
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
    msg += `${emoji} \`${order.transactionCode}\`\n`
    msg += `   ${order.product?.name || '-'} • ${order.variant ? formatPrice(order.variant.price) : '-'}\n`
    msg += `   ${order.customerName} • ${emoji} ${label}\n`
    msg += `   ${formatDate(order.createdAt)}\n\n`
  }

  msg += `_Menampilkan ${orders.length} transaksi terbaru_`

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [
        { text: '🟡 Pending', callback_data: 'cmd:transaksi_pending' },
        { text: '🟢 Sukses', callback_data: 'cmd:transaksi_sukses' },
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
    await sendMessage(chatId, `${statusEmoji} Tidak ada transaksi dengan status *${statusLabel}*.`)
    return
  }

  // For pending orders, show with inline action buttons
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
}

async function handleCekTransaksi(chatId: number, code?: string): Promise<void> {
  if (!code) {
    await sendMessage(chatId, '❌ Format: `/cek_transaksi TRX-XXXXXXXX`')
    return
  }

  const order = await db.order.findUnique({
    where: { transactionCode: code },
    include: { user: { select: { username: true } } },
  })

  if (!order) {
    await sendMessage(chatId, `❌ Transaksi dengan kode \`${code}\` tidak ditemukan.`)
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
    msg += `👤 \`${user.username}\`\n`
    msg += `   📦 ${orderCount} transaksi • Daftar: ${formatDate(user.createdAt)}\n\n`
  }

  msg += `_Menampilkan ${users.length} user terbaru_`

  const buttons: InlineKeyboardButton[][] = []
  for (const user of users.slice(0, 8)) {
    buttons.push([{ text: `👤 ${user.username}`, callback_data: `user_detail:${user.username}` }])
  }

  const keyboard: InlineKeyboardMarkup = { inline_keyboard: buttons }

  await sendMessage(chatId, msg, { reply_markup: keyboard })
}

async function handleUserDetail(chatId: number, username?: string): Promise<void> {
  if (!username) {
    await sendMessage(chatId, '❌ Format: `/user_detail <username>`')
    return
  }

  const user = await db.user.findUnique({
    where: { username },
  })

  if (!user) {
    await sendMessage(chatId, `❌ User \`${username}\` tidak ditemukan.`)
    return
  }

  const orders = await db.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

  const totalSpent = await db.order.aggregate({
    where: { userId: user.id, status: 'success' },
    _sum: { id: true }, // We'll calculate price differently
  })

  let msg = `
👤 *DETAIL USER*

🆔 Username: \`${user.username}\`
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
      msg += `\n${emoji} \`${order.transactionCode}\``
      msg += `\n   ${product?.name || '-'} • ${variant ? formatPrice(variant.price) : '-'} • ${getStatusLabel(order.status)}`
    }
  }

  await sendMessage(chatId, msg)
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
    msg += `${typeEmoji} *${product.name}*\n`
    msg += `   Kategori: ${product.category?.name || '-'} • ${variantCount} varian • ${product.type}\n\n`
  }

  await sendMessage(chatId, msg)
}

// ======== CALLBACK QUERY HANDLER ========
async function handleCallbackQuery(callbackQuery: any): Promise<void> {
  const { data, message, from } = callbackQuery
  const chatId = message?.chat?.id

  if (!data || !chatId) return

  // Verify admin
  const s = await getTelegramSettings()
  if (!s || String(chatId) !== String(s.chatId)) {
    await answerCallbackQuery(callbackQuery.id, '⛔ Akses ditolak')
    return
  }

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
  } else {
    await answerCallbackQuery(callbackQuery.id, '❓ Unknown action')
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

  // Process the approval - same logic as the Next.js API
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
        deliveryInfo = `\n\n🔑 *Akun Dikirim:*\n   Email: \`${availableAccount.email}\`\n   Password: \`${availableAccount.password}\``
        if (availableAccount.info) {
          deliveryInfo += `\n   Info: ${availableAccount.info}`
        }
      } else {
        deliveryInfo = '\n\n⚠️ _Stok akun habis! Tidak ada akun yang tersedia._'
      }
    } else if (product.type === 'digital') {
      if (product.downloadUrl) {
        updateData.downloadLink = product.downloadUrl
        deliveryInfo = `\n\n📥 *Download Link:* ${product.downloadUrl}`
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

  // Fetch updated order with user info
  const updatedOrder = await db.order.findUnique({
    where: { id: orderId },
    include: { user: { select: { username: true } } },
  })

  const variant = await db.variant.findUnique({
    where: { id: order.variantId },
    select: { name: true, price: true },
  })

  // Edit the original message
  const newMsg = `
✅ *TRANSAKSI DI-APPROVE* ✅

📋 *Kode:* \`${order.transactionCode}\`
👤 *Customer:* ${order.customerName}
📦 *Produk:* ${product?.name || '-'}
🏷️ *Varian:* ${variant?.name || '-'}
💰 *Total:* ${variant ? formatPrice(variant.price) : '-'}

🟡 Pending ➡️ 🟢 Sukses${deliveryInfo}

🕐 *Approved:* ${formatDate(new Date())}
`.trim()

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [{ text: '✅ Approved', callback_data: 'noop' }],
    ],
  }

  await editMessageText(chatId, messageId, newMsg, { reply_markup: keyboard })

  // Also send notification about the approval
  const statusMsg = `
🟢 *TRANSAKSI APPROVED VIA BOT*

Kode: \`${order.transactionCode}\`
Customer: ${order.customerName}
Produk: ${product?.name || '-'}
Total: ${variant ? formatPrice(variant.price) : '-'}

_Status berubah: Pending → Sukses_
`.trim()

  await sendMessage(chatId, statusMsg)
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

📋 *Kode:* \`${order.transactionCode}\`
👤 *Customer:* ${order.customerName}
📦 *Produk:* ${product?.name || '-'}
💰 *Total:* ${variant ? formatPrice(variant.price) : '-'}

${getStatusEmoji(order.status)} ${getStatusLabel(order.status)} ➡️ 🔴 Dibatalkan

🕐 *Rejected:* ${formatDate(new Date())}
`.trim()

  const keyboard: InlineKeyboardMarkup = {
    inline_keyboard: [
      [{ text: '❌ Rejected', callback_data: 'noop' }],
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
  if (!details) return

  const msg = buildOrderDetailMessage(details)

  let keyboard: InlineKeyboardMarkup | undefined
  if (details.order.status === 'pending' || details.order.status === 'processing') {
    keyboard = {
      inline_keyboard: [
        [
          { text: '✅ Approve', callback_data: `approve:${orderId}` },
          { text: '❌ Reject', callback_data: `reject:${orderId}` },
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

  switch (command) {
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
    case 'users':
      await handleUsers(chatId)
      break
    case 'produk':
      await handleProduk(chatId)
      break
    case 'help':
      await handleHelp(chatId)
      break
  }
}

// ======== POLLING LOOP ========
async function getUpdates(): Promise<any[]> {
  const s = await getTelegramSettings()
  if (!s) return []

  const url = `${TELEGRAM_API_BASE}${s.botToken}/getUpdates`
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        offset: lastUpdateId + 1,
        timeout: 30, // Long polling timeout
        allowed_updates: ['message', 'callback_query'],
      }),
    })

    const data = await res.json()
    if (data.ok && Array.isArray(data.result)) {
      return data.result
    }
    return []
  } catch (error) {
    // This is expected during long polling timeouts
    return []
  }
}

async function processUpdate(update: any): Promise<void> {
  try {
    if (update.message) {
      const { chat, text, from } = update.message
      if (text && text.startsWith('/')) {
        console.log(`[BOT] Command from ${from?.username || from?.id}: ${text}`)
        await handleCommand(chat.id, text, from)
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

    for (const update of updates) {
      if (update.update_id > lastUpdateId) {
        lastUpdateId = update.update_id
      }
      await processUpdate(update)
    }
  } catch (error) {
    console.error('[BOT] Poll error:', error)
  }

  // Schedule next poll
  setTimeout(pollLoop, POLL_INTERVAL)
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
        botConfigured: !!s,
        lastUpdateId,
        uptime: process.uptime(),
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

    return Response.json({ error: 'Not found' }, { status: 404 })
  },
})

console.log(`[BOT] Health check server running on port ${BOT_POLL_PORT}`)

// ======== START BOT ========
async function startBot(): Promise<void> {
  console.log('[BOT] Starting Telegram Bot...')

  // Wait for settings to be available
  let attempts = 0
  while (attempts < 30) {
    const s = await getTelegramSettings()
    if (s) {
      console.log('[BOT] Telegram settings found. Starting poll...')
      break
    }
    console.log('[BOT] Waiting for Telegram settings to be configured...')
    attempts++
    await new Promise((resolve) => setTimeout(resolve, 5000))
  }

  if (!(await getTelegramSettings())) {
    console.log('[BOT] No Telegram settings found after 150s. Starting in idle mode...')
    // Keep checking periodically
    const checkSettings = async () => {
      const s = await getTelegramSettings()
      if (s && !isRunning) {
        console.log('[BOT] Settings detected! Starting poll...')
        isRunning = true
        pollLoop()
      }
      if (!isRunning) {
        setTimeout(checkSettings, 10000)
      }
    }
    setTimeout(checkSettings, 10000)
    return
  }

  // Set bot commands
  await telegramAPI('setMyCommands', {
    commands: [
      { command: 'start', description: 'Mulai bot' },
      { command: 'help', description: 'Bantuan' },
      { command: 'transaksi', description: 'Transaksi terbaru' },
      { command: 'transaksi_pending', description: 'Transaksi pending' },
      { command: 'transaksi_sukses', description: 'Transaksi sukses' },
      { command: 'cek_transaksi', description: 'Cek transaksi by kode' },
      { command: 'users', description: 'Daftar user' },
      { command: 'user_detail', description: 'Detail user' },
      { command: 'dashboard', description: 'Statistik dashboard' },
      { command: 'produk', description: 'Daftar produk' },
    ],
  })

  isRunning = true
  console.log('[BOT] ✅ Telegram Bot is running!')
  pollLoop()
}

startBot()
