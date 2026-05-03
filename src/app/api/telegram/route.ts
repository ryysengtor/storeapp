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
