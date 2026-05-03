import { db } from '@/lib/db'

interface TelegramNotificationData {
  customerName: string
  customerPhone: string
  username?: string | null
  productName: string
  productType: string
  variantName?: string | null
  paymentMethod: string
  totalPrice: number
  transactionCode: string
  status: string
  timestamp: string
  previousStatus?: string
  productImageUrl?: string | null
  orderId?: string
}

interface UserActivityData {
  type: 'login' | 'register' | 'order'
  username: string
  details?: string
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

function formatPrice(price: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

async function getTelegramSettings(): Promise<{ botToken: string; chatId: string } | null> {
  try {
    const settings = await db.setting.findMany({
      where: {
        key: { in: ['telegramBotToken', 'telegramChatId'] },
      },
    })

    const settingsObj: Record<string, string> = {}
    for (const setting of settings) {
      settingsObj[setting.key] = setting.value
    }

    const botToken = settingsObj.telegramBotToken
    const chatId = settingsObj.telegramChatId

    if (!botToken || !chatId) {
      return null
    }

    return { botToken, chatId }
  } catch (error) {
    console.error('Failed to get Telegram settings:', error)
    return null
  }
}

async function sendTelegramMessage(
  botToken: string,
  chatId: string,
  message: string,
  options?: {
    reply_markup?: Record<string, unknown>
    parse_mode?: string
  }
): Promise<boolean> {
  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: options?.parse_mode || 'Markdown',
        disable_web_page_preview: true,
        ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
      }),
    })

    if (!response.ok) {
      const errorBody = await response.text()
      console.error('Telegram API error:', response.status, errorBody)
      return false
    }

    return true
  } catch (error) {
    console.error('Failed to send Telegram message:', error)
    return false
  }
}

async function sendTelegramPhoto(
  botToken: string,
  chatId: string,
  photoUrl: string,
  caption: string,
  options?: {
    reply_markup?: Record<string, unknown>
  }
): Promise<boolean> {
  try {
    const url = `https://api.telegram.org/bot${botToken}/sendPhoto`
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        photo: photoUrl,
        caption,
        parse_mode: 'Markdown',
        ...(options?.reply_markup ? { reply_markup: options.reply_markup } : {}),
      }),
    })

    if (!response.ok) {
      const errorBody = await response.text()
      console.error('Telegram Photo API error:', response.status, errorBody)
      return false
    }

    return true
  } catch (error) {
    console.error('Failed to send Telegram photo:', error)
    return false
  }
}

function buildNewOrderMessage(data: TelegramNotificationData): string {
  const statusEmoji = getStatusEmoji(data.status)
  const statusLabel = getStatusLabel(data.status)

  return `
${statusEmoji} *TRANSAKSI BARU* ${statusEmoji}

📋 *Kode:* \`${data.transactionCode}\`
📊 *Status:* ${statusEmoji} \`${statusLabel}\`

👤 *Customer:*
   Nama: ${data.customerName}
   Username: ${data.username || '-'}
   WhatsApp: ${data.customerPhone}

📦 *Produk:*
   Nama: ${data.productName}
   Kategori: ${data.productType === 'premium' ? '📱 Aplikasi Premium' : '💻 Produk Digital'}
   Varian: ${data.variantName || '-'}

💳 *Pembayaran:*
   Metode: ${data.paymentMethod}
   Total: ${formatPrice(data.totalPrice)}

🕐 *Waktu:* ${formatDate(data.timestamp)}
`.trim()
}

function buildUpdateMessage(data: TelegramNotificationData): string {
  const statusEmoji = getStatusEmoji(data.status)
  const statusLabel = getStatusLabel(data.status)
  const prevEmoji = getStatusEmoji(data.previousStatus || '')
  const prevLabel = getStatusLabel(data.previousStatus || '')

  let deliveryInfo = ''
  if (data.status === 'success') {
    deliveryInfo = '\n\n🔑 Akun/Link digital akan dikirim ke customer.'
  }

  return `
${statusEmoji} *UPDATE TRANSAKSI* ${statusEmoji}

📋 *Kode:* \`${data.transactionCode}\`

${prevEmoji} \`${prevLabel}\` ➡️ ${statusEmoji} \`${statusLabel}\`

👤 *Customer:*
   Nama: ${data.customerName}
   Username: ${data.username || '-'}
   WhatsApp: ${data.customerPhone}

📦 *Produk:*
   Nama: ${data.productName}
   Kategori: ${data.productType === 'premium' ? '📱 Aplikasi Premium' : '💻 Produk Digital'}
   Varian: ${data.variantName || '-'}

💳 *Pembayaran:*
   Metode: ${data.paymentMethod}
   Total: ${formatPrice(data.totalPrice)}

🕐 *Waktu:* ${formatDate(data.timestamp)}${deliveryInfo}
`.trim()
}

function buildUserActivityMessage(data: UserActivityData): string {
  const typeEmoji = data.type === 'login' ? '🔐' : data.type === 'register' ? '🆕' : '📦'
  const typeLabel = data.type === 'login' ? 'LOGIN' : data.type === 'register' ? 'REGISTRASI' : 'ORDER'

  return `
${typeEmoji} *AKTIVITAS USER: ${typeLabel}*

👤 Username: \`${data.username}\`
${data.details ? `📋 ${data.details}` : ''}
🕐 *Waktu:* ${formatDate(new Date().toISOString())}
`.trim()
}

export async function sendTelegramNotification(data: TelegramNotificationData): Promise<boolean> {
  const settings = await getTelegramSettings()
  if (!settings) {
    console.log('Telegram not configured, skipping notification')
    return false
  }

  const isUpdate = !!data.previousStatus
  const message = isUpdate ? buildUpdateMessage(data) : buildNewOrderMessage(data)

  // Build inline keyboard for new pending orders
  let replyMarkup: Record<string, unknown> | undefined

  if (data.status === 'pending' && data.orderId) {
    replyMarkup = {
      inline_keyboard: [
        [
          { text: '✅ Approve', callback_data: `approve:${data.orderId}` },
          { text: '❌ Reject', callback_data: `reject:${data.orderId}` },
        ],
        [
          { text: '📋 Detail', callback_data: `detail:${data.orderId}` },
        ],
      ],
    }
  }

  // Send with product image if available
  if (data.productImageUrl) {
    return sendTelegramPhoto(settings.botToken, settings.chatId, data.productImageUrl, message, {
      reply_markup: replyMarkup,
    })
  }

  return sendTelegramMessage(settings.botToken, settings.chatId, message, {
    reply_markup: replyMarkup,
  })
}

export async function sendTelegramUserActivity(data: UserActivityData): Promise<boolean> {
  const settings = await getTelegramSettings()
  if (!settings) {
    return false
  }

  const message = buildUserActivityMessage(data)
  return sendTelegramMessage(settings.botToken, settings.chatId, message)
}

export async function testTelegramConnection(botToken: string, chatId: string): Promise<{ success: boolean; message: string }> {
  try {
    const testMessage = `
🔔 *TEST KONEKSI TELEGRAM*

Integrasi Telegram Bot berhasil terhubung!

✅ Bot Token valid
✅ Chat ID terkonfirmasi

Pesanan baru dan update status akan otomatis dikirim ke sini.
Gunakan /start di bot untuk mengakses menu kontrol admin.

_Tested at: ${new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}_
`.trim()

    const success = await sendTelegramMessage(botToken, chatId, testMessage)

    if (success) {
      return { success: true, message: 'Koneksi berhasil! Pesan test telah dikirim ke Telegram. Ketik /start di bot untuk mulai.' }
    } else {
      return { success: false, message: 'Gagal mengirim pesan. Periksa Bot Token dan Chat ID.' }
    }
  } catch (error) {
    console.error('Telegram test error:', error)
    return { success: false, message: 'Terjadi kesalahan saat menghubungi Telegram API.' }
  }
}

export async function getTelegramBotInfo(): Promise<{ ok: boolean; botInfo?: { id: number; username: string; first_name: string }; error?: string }> {
  try {
    const settings = await getTelegramSettings()
    if (!settings) {
      return { ok: false, error: 'Bot not configured' }
    }

    const url = `https://api.telegram.org/bot${settings.botToken}/getMe`
    const res = await fetch(url)
    const data = await res.json()

    if (data.ok) {
      return { ok: true, botInfo: data.result }
    }
    return { ok: false, error: data.description || 'Failed to get bot info' }
  } catch (error) {
    return { ok: false, error: String(error) }
  }
}
