import { NextResponse } from 'next/server'
import { testTelegramConnection } from '@/lib/telegram'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { botToken, chatId, action } = body

    if (action === 'test') {
      if (!botToken || !chatId) {
        return NextResponse.json(
          { success: false, message: 'Bot Token dan Chat ID harus diisi' },
          { status: 400 }
        )
      }

      const result = await testTelegramConnection(botToken, chatId)
      return NextResponse.json(result)
    }

    if (action === 'restart') {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 5000)
        const res = await fetch('http://localhost:3002/restart', {
          method: 'POST',
          signal: controller.signal,
        })
        clearTimeout(timeoutId)
        const data = await res.json()
        return NextResponse.json({ success: true, message: 'Bot service restarted', data })
      } catch {
        return NextResponse.json(
          { success: false, message: 'Bot service tidak dapat dijangkau. Pastikan service berjalan di port 3002.' },
          { status: 500 }
        )
      }
    }

    if (action === 'reload-settings') {
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 5000)
        const res = await fetch('http://localhost:3002/reload-settings', {
          method: 'POST',
          signal: controller.signal,
        })
        clearTimeout(timeoutId)
        const data = await res.json()
        return NextResponse.json({ success: true, message: 'Settings reloaded', data })
      } catch {
        return NextResponse.json(
          { success: false, message: 'Bot service tidak dapat dijangkau.' },
          { status: 500 }
        )
      }
    }

    return NextResponse.json(
      { success: false, message: 'Invalid action' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Telegram API error:', error)
    return NextResponse.json(
      { success: false, message: 'Terjadi kesalahan server' },
      { status: 500 }
    )
  }
}
