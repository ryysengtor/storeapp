import nodemailer from 'nodemailer'
import { db } from '@/lib/db'

interface SmtpConfig {
  mailScheme: string
  mailMailer: string
  mailHost: string
  mailPort: string
  mailUsername: string
  mailPassword: string
  mailFromAddress: string
  mailFromName: string
}

const SMTP_SETTING_KEYS = [
  'mailScheme',
  'mailMailer',
  'mailHost',
  'mailPort',
  'mailUsername',
  'mailPassword',
  'mailFromAddress',
  'mailFromName',
]

export async function getSmtpConfig(): Promise<SmtpConfig | null> {
  try {
    const settings = await db.setting.findMany({
      where: { key: { in: SMTP_SETTING_KEYS } },
    })

    const obj: Record<string, string> = {}
    for (const s of settings) {
      obj[s.key] = s.value
    }

    if (!obj.mailHost || !obj.mailUsername || !obj.mailPassword) {
      return null
    }

    return {
      mailScheme: obj.mailScheme || '',
      mailMailer: obj.mailMailer || 'smtp',
      mailHost: obj.mailHost,
      mailPort: obj.mailPort || '587',
      mailUsername: obj.mailUsername,
      mailPassword: obj.mailPassword,
      mailFromAddress: obj.mailFromAddress || obj.mailUsername,
      mailFromName: obj.mailFromName || 'Digital Store',
    }
  } catch (error) {
    console.error('Failed to get SMTP config:', error)
    return null
  }
}

function createTransporter(config: SmtpConfig) {
  return nodemailer.createTransport({
    host: config.mailHost,
    port: parseInt(config.mailPort) || 587,
    secure: parseInt(config.mailPort) === 465,
    auth: {
      user: config.mailUsername,
      pass: config.mailPassword,
    },
  })
}

interface OrderEmailData {
  customerName: string
  customerEmail: string
  customerPhone: string
  transactionCode: string
  productName: string
  productType: string // 'premium' or 'digital'
  variantName: string
  paymentMethod: string
  totalPrice: number
  status: string
  orderTime: string
  // For premium products
  accountEmail?: string | null
  accountPassword?: string | null
  accountInfo?: string | null
  // For digital products
  downloadLink?: string | null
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
    dateStyle: 'long',
    timeStyle: 'short',
  })
}

function buildOrderSuccessHtml(data: OrderEmailData): string {
  const productTypeLabel = data.productType === 'premium' ? 'Aplikasi Premium' : 'Produk Digital'
  const productTypeIcon = data.productType === 'premium' ? '📱' : '💻'

  let accessSection = ''
  if (data.productType === 'premium' && data.accountEmail) {
    accessSection = `
      <div style="background: #E8F5E9; border: 2px solid #4CAF50; border-radius: 12px; padding: 20px; margin-top: 16px;">
        <h3 style="margin: 0 0 12px 0; color: #2E7D32; font-size: 16px;">🔑 Detail Akses Akun</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 6px 0; font-weight: bold; color: #555; width: 120px;">Email:</td>
            <td style="padding: 6px 0; color: #1a1a1a; font-family: monospace; font-size: 14px;">${data.accountEmail}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; font-weight: bold; color: #555;">Password:</td>
            <td style="padding: 6px 0; color: #1a1a1a; font-family: monospace; font-size: 14px;">${data.accountPassword || '-'}</td>
          </tr>
          ${data.accountInfo ? `
          <tr>
            <td style="padding: 6px 0; font-weight: bold; color: #555;">Info:</td>
            <td style="padding: 6px 0; color: #1a1a1a; font-size: 14px;">${data.accountInfo}</td>
          </tr>
          ` : ''}
        </table>
      </div>
    `
  } else if (data.productType === 'digital' && data.downloadLink) {
    accessSection = `
      <div style="background: #E3F2FD; border: 2px solid #2196F3; border-radius: 12px; padding: 20px; margin-top: 16px;">
        <h3 style="margin: 0 0 12px 0; color: #1565C0; font-size: 16px;">📥 Link Download</h3>
        <a href="${data.downloadLink}" style="display: inline-block; background: #2196F3; color: white; padding: 10px 24px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 14px;">Download File</a>
        <p style="margin: 8px 0 0 0; font-size: 12px; color: #666; word-break: break-all;">Link: ${data.downloadLink}</p>
      </div>
    `
  }

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body style="margin: 0; padding: 0; background: #f5f0e8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <!-- Header -->
    <div style="background: #1a1a1a; border-radius: 16px 16px 0 0; padding: 24px; text-align: center;">
      <h1 style="margin: 0; color: #FFE156; font-size: 24px;">✅ Pesanan Berhasil!</h1>
      <p style="margin: 8px 0 0 0; color: #aaa; font-size: 14px;">Transaksi telah dikonfirmasi oleh admin</p>
    </div>

    <!-- Content -->
    <div style="background: white; border: 2px solid #e0e0e0; border-top: none; border-radius: 0 0 16px 16px; padding: 24px;">
      
      <!-- Status Badge -->
      <div style="text-align: center; margin-bottom: 20px;">
        <span style="display: inline-block; background: #7CFF7C; color: #1a1a1a; padding: 6px 20px; border-radius: 20px; font-weight: bold; font-size: 14px; border: 2px solid #1a1a1a;">✅ SUKSES</span>
      </div>

      <!-- Order Details -->
      <div style="background: #FFF8E7; border: 2px solid #e0d5b0; border-radius: 12px; padding: 20px;">
        <h3 style="margin: 0 0 12px 0; color: #1a1a1a; font-size: 16px;">📋 Detail Pesanan</h3>
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666; width: 140px;">Kode Transaksi:</td>
            <td style="padding: 8px 0; color: #FF6B9D; font-weight: bold; font-family: monospace; font-size: 15px;">${data.transactionCode}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">Nama:</td>
            <td style="padding: 8px 0; color: #1a1a1a;">${data.customerName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">Email:</td>
            <td style="padding: 8px 0; color: #1a1a1a;">${data.customerEmail}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">WhatsApp:</td>
            <td style="padding: 8px 0; color: #1a1a1a;">${data.customerPhone}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">Produk:</td>
            <td style="padding: 8px 0; color: #1a1a1a; font-weight: bold;">${data.productName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">Kategori:</td>
            <td style="padding: 8px 0; color: #1a1a1a;">${productTypeIcon} ${productTypeLabel}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">Varian:</td>
            <td style="padding: 8px 0; color: #1a1a1a;">${data.variantName}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">Pembayaran:</td>
            <td style="padding: 8px 0; color: #1a1a1a;">${data.paymentMethod}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">Total:</td>
            <td style="padding: 8px 0; color: #1a1a1a; font-weight: bold; font-size: 18px;">${formatPrice(data.totalPrice)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #666;">Waktu:</td>
            <td style="padding: 8px 0; color: #1a1a1a;">${formatDate(data.orderTime)}</td>
          </tr>
        </table>
      </div>

      <!-- Access Section -->
      ${accessSection}

      <!-- Instructions -->
      <div style="background: #FFF3E0; border: 2px solid #FFB74D; border-radius: 12px; padding: 16px; margin-top: 16px;">
        <h4 style="margin: 0 0 8px 0; color: #E65100; font-size: 14px;">📝 Instruksi</h4>
        ${data.productType === 'premium' ? `
        <ul style="margin: 0; padding-left: 20px; color: #555; font-size: 13px; line-height: 1.6;">
          <li>Gunakan email & password di atas untuk login ke aplikasi</li>
          <li>Jangan bagikan akun ini kepada orang lain</li>
          <li>Hubungi admin jika ada kendala akses</li>
        </ul>
        ` : `
        <ul style="margin: 0; padding-left: 20px; color: #555; font-size: 13px; line-height: 1.6;">
          <li>Klik tombol download di atas untuk mengunduh file</li>
          <li>Link download bersifat personal</li>
          <li>Hubungi admin jika link tidak berfungsi</li>
        </ul>
        `}
      </div>

    </div>

    <!-- Footer -->
    <div style="text-align: center; padding: 20px; color: #999; font-size: 12px;">
      <p style="margin: 0;">Email ini dikirim otomatis oleh sistem Digital Store</p>
      <p style="margin: 4px 0 0 0;">Jika Anda tidak merasa melakukan pemesanan, abaikan email ini.</p>
    </div>
  </div>
</body>
</html>
  `
}

export async function sendOrderSuccessEmail(data: OrderEmailData): Promise<{ success: boolean; message: string }> {
  const config = await getSmtpConfig()
  if (!config) {
    console.log('SMTP not configured, skipping email')
    return { success: false, message: 'SMTP not configured' }
  }

  if (!data.customerEmail) {
    console.log('No customer email provided, skipping email')
    return { success: false, message: 'No customer email' }
  }

  try {
    const transporter = createTransporter(config)
    
    const productTypeLabel = data.productType === 'premium' ? 'Aplikasi Premium' : 'Produk Digital'
    
    const mailOptions = {
      from: `"${config.mailFromName}" <${config.mailFromAddress}>`,
      to: data.customerEmail,
      subject: `✅ Pesanan Berhasil - ${data.transactionCode} | ${data.productName}`,
      html: buildOrderSuccessHtml(data),
    }

    const info = await transporter.sendMail(mailOptions)
    console.log('Email sent successfully:', info.messageId)
    return { success: true, message: `Email sent: ${info.messageId}` }
  } catch (error) {
    console.error('Failed to send email:', error)
    return { success: false, message: `Failed to send email: ${error instanceof Error ? error.message : 'Unknown error'}` }
  }
}

export async function testSmtpConnection(config: SmtpConfig): Promise<{ success: boolean; message: string }> {
  try {
    const transporter = createTransporter(config)
    await transporter.verify()
    return { success: true, message: 'Koneksi SMTP berhasil!' }
  } catch (error) {
    console.error('SMTP test failed:', error)
    return { success: false, message: `Koneksi gagal: ${error instanceof Error ? error.message : 'Unknown error'}` }
  }
}
