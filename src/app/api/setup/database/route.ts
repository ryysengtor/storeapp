import { NextResponse } from 'next/server'
import { isSupabaseConfigured, getSupabaseAdmin } from '@/lib/supabase'

export async function POST() {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { success: false, message: 'Supabase is not configured', error: 'Missing environment variables' },
        { status: 400 }
      )
    }

    const admin = getSupabaseAdmin()

    // ------------------------------------------------------------------
    // 1. Create default admin account
    // ------------------------------------------------------------------
    const { error: adminErr } = await admin
      .from('admins')
      .upsert({ username: 'admin', password: 'admin123' }, { onConflict: 'username' })

    if (adminErr) {
      console.error('Failed to seed admins:', adminErr)
      return NextResponse.json(
        { success: false, message: 'Failed to create admin account', error: adminErr.message },
        { status: 500 }
      )
    }

    // ------------------------------------------------------------------
    // 2. Create default categories
    // ------------------------------------------------------------------
    const categories = [
      { name: 'Aplikasi Premium', icon: '📱' },
      { name: 'Produk Digital', icon: '💎' },
      { name: 'Sosial Media', icon: '💬' },
      { name: 'Tools', icon: '🔧' },
    ]

    const { error: catErr } = await admin.from('categories').upsert(categories, { onConflict: 'name' })
    if (catErr) {
      console.error('Failed to seed categories:', catErr)
      return NextResponse.json(
        { success: false, message: 'Failed to create categories', error: catErr.message },
        { status: 500 }
      )
    }

    // ------------------------------------------------------------------
    // 3. Create default settings
    // ------------------------------------------------------------------
    const settings = [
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
      { key: 'telegramBotToken', value: '' },
      { key: 'telegramChatId', value: '' },
      { key: 'mailScheme', value: '' },
      { key: 'mailMailer', value: 'smtp' },
      { key: 'mailHost', value: '' },
      { key: 'mailPort', value: '587' },
      { key: 'mailUsername', value: '' },
      { key: 'mailPassword', value: '' },
      { key: 'mailFromAddress', value: '' },
      { key: 'mailFromName', value: '' },
      { key: 'musicUrl', value: '' },
      { key: 'musicEnabled', value: 'false' },
      { key: 'musicAutoplay', value: 'false' },
      { key: 'tutorialQris', value: '' },
      { key: 'tutorialBank', value: '' },
      { key: 'tutorialEwallet', value: '' },
    ]

    const { error: settErr } = await admin.from('settings').upsert(settings, { onConflict: 'key' })
    if (settErr) {
      console.error('Failed to seed settings:', settErr)
      return NextResponse.json(
        { success: false, message: 'Failed to create settings', error: settErr.message },
        { status: 500 }
      )
    }

    // ------------------------------------------------------------------
    // 4. Create default payment methods
    // ------------------------------------------------------------------
    const paymentMethods = [
      { type: 'bank', name: 'BCA', icon: '🏦', account_no: '1234567890', account_name: 'Digital Store', color: '#0060AF', enabled: true, order: 0 },
      { type: 'bank', name: 'BRI', icon: '🏦', account_no: '0987654321', account_name: 'Digital Store', color: '#00529C', enabled: true, order: 1 },
      { type: 'ewallet', name: 'GoPay', icon: '📱', account_no: '081234567890', account_name: 'Digital Store', color: '#00AED6', enabled: true, order: 2 },
      { type: 'ewallet', name: 'OVO', icon: '📱', account_no: '081234567890', account_name: 'Digital Store', color: '#4C3494', enabled: true, order: 3 },
      { type: 'ewallet', name: 'DANA', icon: '📱', account_no: '081234567890', account_name: 'Digital Store', color: '#108EE9', enabled: true, order: 4 },
      { type: 'qris', name: 'QRIS', icon: '📷', account_no: null, account_name: null, color: '#E61E32', enabled: true, order: 5 },
    ]

    const { error: payErr } = await admin.from('payment_methods').upsert(paymentMethods, { onConflict: 'name' })
    if (payErr) {
      console.error('Failed to seed payment methods:', payErr)
      return NextResponse.json(
        { success: false, message: 'Failed to create payment methods', error: payErr.message },
        { status: 500 }
      )
    }

    // ------------------------------------------------------------------
    // 5. Create default badges
    // ------------------------------------------------------------------
    const badges = [
      { name: 'Hot Deal', icon: '🔥', color: '#FF6B6B', gradient_from: '#FF6B6B', gradient_to: '#FF8E53', icon_type: 'emoji' },
      { name: 'Best Seller', icon: '⭐', color: '#FFD93D', gradient_from: '#FFD93D', gradient_to: '#FF6B6B', icon_type: 'emoji' },
      { name: 'New', icon: '🆕', color: '#4ECDC4', gradient_from: '#4ECDC4', gradient_to: '#44B09E', icon_type: 'emoji' },
      { name: 'Limited', icon: '⏰', color: '#A855F7', gradient_from: '#A855F7', gradient_to: '#6366F1', icon_type: 'emoji' },
      { name: 'Discount', icon: '💰', color: '#22C55E', gradient_from: '#22C55E', gradient_to: '#16A34A', icon_type: 'emoji' },
    ]

    const { error: badgeErr } = await admin.from('badges').upsert(badges, { onConflict: 'name' })
    if (badgeErr) {
      console.error('Failed to seed badges:', badgeErr)
      return NextResponse.json(
        { success: false, message: 'Failed to create badges', error: badgeErr.message },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Database initialized successfully with seed data!',
    })
  } catch (err) {
    console.error('Failed to initialize database:', err)
    return NextResponse.json(
      { success: false, message: 'Failed to initialize database', error: String(err) },
      { status: 500 }
    )
  }
}
