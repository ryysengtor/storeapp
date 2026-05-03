import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function POST() {
  try {
    // Clear existing data (in reverse dependency order)
    await db.order.deleteMany()
    await db.variant.deleteMany()
    await db.productBadge.deleteMany()
    await db.product.deleteMany()
    await db.badge.deleteMany()
    await db.category.deleteMany()
    await db.banner.deleteMany()
    await db.paymentMethod.deleteMany()
    await db.setting.deleteMany()
    await db.admin.deleteMany()

    // Create categories
    const streaming = await db.category.create({
      data: { name: 'Streaming', icon: '📺' },
    })
    const design = await db.category.create({
      data: { name: 'Design', icon: '🎨' },
    })
    const productivity = await db.category.create({
      data: { name: 'Productivity', icon: '🚀' },
    })

    // Create badges
    const populer = await db.badge.create({
      data: { name: 'Populer', icon: '🔥', color: '#FF6B6B' },
    })
    const terlaris = await db.badge.create({
      data: { name: 'Terlaris', icon: '⭐', color: '#FFD93D' },
    })

    // Create products with variants
    const youtubePremium = await db.product.create({
      data: {
        name: 'YouTube Premium',
        description: 'Nikmati YouTube tanpa iklan, background play, dan YouTube Music Premium.',
        usage: 'Aktifkan melalui link yang dikirim setelah pembayaran.',
        imageUrl: '/products/youtube.png',
        categoryId: streaming.id,
        badges: {
          create: [{ badgeId: populer.id }, { badgeId: terlaris.id }],
        },
        variants: {
          create: [
            { name: '1 Bulan', duration: 1, price: 25000 },
            { name: '3 Bulan', duration: 3, price: 65000 },
            { name: '1 Tahun', duration: 12, price: 230000 },
          ],
        },
      },
    })

    const spotifyPremium = await db.product.create({
      data: {
        name: 'Spotify Premium',
        description: 'Dengarkan musik tanpa iklan, download lagu, dan skip tanpa batas.',
        usage: 'Aktifkan melalui link yang dikirim setelah pembayaran.',
        imageUrl: '/products/spotify.png',
        categoryId: streaming.id,
        badges: {
          create: [{ badgeId: populer.id }],
        },
        variants: {
          create: [
            { name: '1 Bulan', duration: 1, price: 20000 },
            { name: '3 Bulan', duration: 3, price: 55000 },
            { name: '1 Tahun', duration: 12, price: 200000 },
          ],
        },
      },
    })

    const canvaPro = await db.product.create({
      data: {
        name: 'Canva Pro',
        description: 'Akses semua template premium, elemen, dan fitur desain profesional.',
        usage: 'Aktifkan melalui link yang dikirim setelah pembayaran.',
        imageUrl: '/products/canva.png',
        categoryId: design.id,
        badges: {
          create: [{ badgeId: terlaris.id }],
        },
        variants: {
          create: [
            { name: '1 Bulan', duration: 1, price: 30000 },
            { name: '3 Bulan', duration: 3, price: 80000 },
            { name: '1 Tahun', duration: 12, price: 280000 },
          ],
        },
      },
    })

    const netflixPremium = await db.product.create({
      data: {
        name: 'Netflix Premium',
        description: 'Streaming film dan serial terbaru dengan kualitas 4K Ultra HD.',
        usage: 'Aktifkan melalui link yang dikirim setelah pembayaran.',
        imageUrl: '/products/netflix.png',
        categoryId: streaming.id,
        badges: {
          create: [{ badgeId: populer.id }],
        },
        variants: {
          create: [
            { name: '1 Bulan', duration: 1, price: 45000 },
            { name: '3 Bulan', duration: 3, price: 120000 },
            { name: '1 Tahun', duration: 12, price: 430000 },
          ],
        },
      },
    })

    const disneyHotstar = await db.product.create({
      data: {
        name: 'Disney+ Hotstar',
        description: 'Tonton konten Disney, Marvel, Star Wars, dan banyak lagi.',
        usage: 'Aktifkan melalui link yang dikirim setelah pembayaran.',
        imageUrl: '/products/disney.png',
        categoryId: streaming.id,
        variants: {
          create: [
            { name: '1 Bulan', duration: 1, price: 25000 },
            { name: '1 Tahun', duration: 12, price: 200000 },
          ],
        },
      },
    })

    const adobeCC = await db.product.create({
      data: {
        name: 'Adobe Creative Cloud',
        description: 'Akses lengkap ke Photoshop, Illustrator, Premiere Pro, dan aplikasi Adobe lainnya.',
        usage: 'Aktifkan melalui link yang dikirim setelah pembayaran.',
        imageUrl: '/products/adobe.png',
        categoryId: productivity.id,
        badges: {
          create: [{ badgeId: terlaris.id }],
        },
        variants: {
          create: [
            { name: '1 Bulan', duration: 1, price: 50000 },
            { name: '1 Tahun', duration: 12, price: 450000 },
          ],
        },
      },
    })

    // Create digital products
    const ebookDesign = await db.product.create({
      data: {
        name: 'E-Book: Panduan Desain Profesional',
        description: 'Panduan lengkap belajar desain grafis dari dasar hingga mahir. Termasuk tutorial Photoshop, Illustrator, dan Figma.',
        usage: 'Download file PDF setelah pembayaran dikonfirmasi.',
        imageUrl: '/products/canva.png',
        type: 'digital',
        downloadUrl: 'https://example.com/downloads/panduan-desain.pdf',
        categoryId: design.id,
        badges: {
          create: [{ badgeId: terlaris.id }],
        },
        variants: {
          create: [
            { name: 'Reguler', duration: 1, price: 35000 },
            { name: 'Premium + Template', duration: 1, price: 75000 },
          ],
        },
      },
    })

    const scriptBot = await db.product.create({
      data: {
        name: 'Script Bot WhatsApp Pro',
        description: 'Script bot WhatsApp lengkap dengan fitur auto-reply, menu interaktif, dan integrasi payment gateway.',
        usage: 'Download file script dan ikuti panduan instalasi yang tersedia.',
        imageUrl: '/products/youtube.png',
        type: 'digital',
        downloadUrl: 'https://example.com/downloads/wa-bot-pro.zip',
        categoryId: productivity.id,
        badges: {
          create: [{ badgeId: populer.id }],
        },
        variants: {
          create: [
            { name: 'Versi Standar', duration: 1, price: 50000 },
            { name: 'Versi Full + Support', duration: 1, price: 150000 },
          ],
        },
      },
    })

    const templatePack = await db.product.create({
      data: {
        name: 'Pack Template Canva 500+',
        description: 'Koleksi 500+ template Canva premium untuk social media, presentasi, dan marketing. Termasuk template Instagram, YouTube, dan lainnya.',
        usage: 'Akses template melalui link yang diberikan setelah pembayaran.',
        imageUrl: '/products/canva.png',
        type: 'digital',
        downloadUrl: 'https://example.com/downloads/canva-template-pack',
        categoryId: design.id,
        variants: {
          create: [
            { name: 'Pack Basic (200+)', duration: 1, price: 25000 },
            { name: 'Pack Pro (500+)', duration: 1, price: 55000 },
          ],
        },
      },
    })

    // Create default settings
    const defaultSettings = [
      { key: 'siteName', value: 'Digital Store' },
      { key: 'whatsappNumber', value: '6281234567890' },
      { key: 'socialInstagram', value: '' },
      { key: 'socialTwitter', value: '' },
      { key: 'socialFacebook', value: '' },
      { key: 'bannerUrl', value: '' },
      { key: 'logoUrl', value: '' },
      { key: 'qrisImageUrl', value: '' },
      { key: 'themeMode', value: 'light' },
      { key: 'themePrimaryColor', value: '#FFE156' },
      { key: 'themeBackgroundColor', value: '#FFF8E7' },
      { key: 'themeAccentColor', value: '#FF6B9D' },
    ]

    for (const setting of defaultSettings) {
      await db.setting.create({ data: setting })
    }

    // Create default payment methods
    const defaultPaymentMethods = [
      { type: 'qris', name: 'QRIS', icon: '📱', imageUrl: '', color: '#7CFF7C', enabled: true, order: 0 },
      { type: 'ewallet', name: 'DANA', icon: '💙', accountNo: '', color: '#6CB4EE', enabled: true, order: 1 },
      { type: 'ewallet', name: 'OVO', icon: '💜', accountNo: '', color: '#C89EFF', enabled: true, order: 2 },
      { type: 'ewallet', name: 'GoPay', icon: '💚', accountNo: '', color: '#7CFF7C', enabled: true, order: 3 },
      { type: 'ewallet', name: 'ShopeePay', icon: '🧡', accountNo: '', color: '#FFB347', enabled: true, order: 4 },
      { type: 'bank', name: 'BCA', icon: '🏦', accountNo: '', accountName: '', color: '#6CB4EE', enabled: true, order: 5 },
      { type: 'bank', name: 'BRI', icon: '🏦', accountNo: '', accountName: '', color: '#FF6B9D', enabled: true, order: 6 },
      { type: 'bank', name: 'BNI', icon: '🏦', accountNo: '', accountName: '', color: '#FFB347', enabled: true, order: 7 },
      { type: 'bank', name: 'SeaBank', icon: '🏦', accountNo: '', accountName: '', color: '#C89EFF', enabled: true, order: 8 },
      { type: 'bank', name: 'Mandiri', icon: '🏦', accountNo: '', accountName: '', color: '#FFE156', enabled: true, order: 9 },
    ]

    for (const method of defaultPaymentMethods) {
      await db.paymentMethod.create({ data: method })
    }

    // Create default admin
    await db.admin.create({
      data: {
        username: 'admin',
        password: 'admin123',
      },
    })

    return NextResponse.json({
      message: 'Database seeded successfully',
      data: {
        categories: 3,
        badges: 2,
        products: 6,
        settings: defaultSettings.length,
        admin: 1,
      },
    })
  } catch (error) {
    console.error('Failed to seed database:', error)
    return NextResponse.json(
      { error: 'Failed to seed database' },
      { status: 500 }
    )
  }
}
