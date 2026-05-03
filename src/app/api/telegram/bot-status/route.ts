import { NextResponse } from 'next/server'
import { getTelegramBotInfo } from '@/lib/telegram'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    // Get bot info with timeout
    let botInfo: { ok: boolean; botInfo?: { id: number; username: string; first_name: string }; error?: string } = { ok: false }
    try {
      botInfo = await getTelegramBotInfo()
    } catch {
      botInfo = { ok: false }
    }

    // Check bot service health with short timeout
    let botServiceStatus = 'unknown'
    let botServiceData: Record<string, unknown> = {}
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)
      const healthRes = await fetch('http://localhost:3002/health', {
        signal: controller.signal,
      })
      clearTimeout(timeoutId)
      if (healthRes.ok) {
        const healthData = await healthRes.json()
        botServiceStatus = healthData.status
        botServiceData = healthData
      }
    } catch {
      botServiceStatus = 'offline'
    }

    return NextResponse.json({
      botInfo: botInfo.ok ? botInfo.botInfo : null,
      botServiceStatus,
      botConfigured: botInfo.ok,
      botServiceData,
      botError: botInfo.ok ? null : botInfo.error,
    })
  } catch (error) {
    console.error('Failed to get Telegram bot status:', error)
    return NextResponse.json(
      { botInfo: null, botServiceStatus: 'error', botConfigured: false, botError: String(error) }
    )
  }
}
