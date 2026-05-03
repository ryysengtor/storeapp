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

function buildMessage(data: TelegramNotificationData, isUpdate: boolean): string {
  const statusEmoji = getStatusEmoji(data.status)
  const statusLabel = getStatusLabel(data.status)

  if (isUpdate && data.previousStatus) {
    const prevEmoji = getStatusEmoji(data.previousStatus)
    const prevLabel = getStatusLabel(data.previousStatus)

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
   Kategori: ${data.productType === 'premium' ? '📱 Aplikasi Premium' : data.productType === 'digital' ? '💻 Produk Digital' : data.productType}
   Varian: ${data.variantName || '-'}

💳 *Pembayaran:*
   Metode: ${data.paymentMethod}
   Total: ${formatPrice(data.totalPrice)}

🕐 *Waktu:* ${formatDate(data.timestamp)}

\`\`\`
Status: ${prevLabel} → ${statusLabel}
\`\`\`
`.trim()
  }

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
   Kategori: ${data.productType === 'premium' ? '📱 Aplikasi Premium' : data.productType === 'digital' ? '💻 Produk Digital' : data.productType}
   Varian: ${data.variantName || '-'}

💳 *Pembayaran:*
   Metode: ${data.paymentMethod}
   Total: ${formatPrice(data.totalPrice)}

🕐 *Waktu:* ${formatDate(data.timestamp)}
`.trim()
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

async function sendTelegramMessage(botToken: string, chatId: string, message: string): Promise<boolean> {
  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        parse_mode: 'Markdown',
        disable_web_page_preview: true,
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

export async function sendTelegramNotification(data: TelegramNotificationData): Promise<boolean> {
  const settings = await getTelegramSettings()
  if (!settings) {
    console.log('Telegram not configured, skipping notification')
    return false
  }

  const isUpdate = !!data.previousStatus
  const message = buildMessage(data, isUpdate)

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

_Tested at: ${new Date().toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}_
`.trim()

    const success = await sendTelegramMessage(botToken, chatId, testMessage)

    if (success) {
      return { success: true, message: 'Koneksi berhasil! Pesan test telah dikirim ke Telegram.' }
    } else {
      return { success: false, message: 'Gagal mengirim pesan. Periksa Bot Token dan Chat ID.' }
    }
  } catch (error) {
    console.error('Telegram test error:', error)
    return { success: false, message: 'Terjadi kesalahan saat menghubungi Telegram API.' }
  }
}
