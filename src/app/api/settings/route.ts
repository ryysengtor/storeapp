import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const settings = await db.setting.findMany()
    
    // Convert array to key-value object
    const settingsObj: Record<string, string> = {}
    for (const setting of settings) {
      settingsObj[setting.key] = setting.value
    }

    return NextResponse.json(settingsObj)
  } catch (error) {
    console.error('Failed to fetch settings:', error)
    return NextResponse.json(
      { error: 'Failed to fetch settings' },
      { status: 500 }
    )
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json()
    
    if (typeof body !== 'object' || body === null) {
      return NextResponse.json(
        { error: 'Request body must be a key-value object' },
        { status: 400 }
      )
    }

    const validKeys = [
      'siteName',
      'whatsappNumber',
      'socialInstagram',
      'socialTwitter',
      'socialFacebook',
      'bannerUrl',
      'logoUrl',
      'qrisImageUrl',
      'themeMode',
      'themePrimaryColor',
      'themeBackgroundColor',
      'themeAccentColor',
      'telegramBotToken',
      'telegramChatId',
      // SMTP Settings
      'mailScheme',
      'mailMailer',
      'mailHost',
      'mailPort',
      'mailUsername',
      'mailPassword',
      'mailFromAddress',
      'mailFromName',
      // Music Settings
      'musicUrl',
      'musicEnabled',
      'musicAutoplay',
      // Payment Tutorial Settings
      'tutorialQris',
      'tutorialBank',
      'tutorialEwallet',
    ]

    const updates = Object.entries(body).filter(([key]) => validKeys.includes(key))

    if (updates.length === 0) {
      return NextResponse.json(
        { error: `No valid settings provided. Valid keys: ${validKeys.join(', ')}` },
        { status: 400 }
      )
    }

    // Upsert each setting
    for (const [key, value] of updates) {
      await db.setting.upsert({
        where: { key },
        update: { value: String(value) },
        create: { key, value: String(value) },
      })
    }

    // Return updated settings
    const settings = await db.setting.findMany()
    const settingsObj: Record<string, string> = {}
    for (const setting of settings) {
      settingsObj[setting.key] = setting.value
    }

    return NextResponse.json(settingsObj)
  } catch (error) {
    console.error('Failed to update settings:', error)
    return NextResponse.json(
      { error: 'Failed to update settings' },
      { status: 500 }
    )
  }
}
