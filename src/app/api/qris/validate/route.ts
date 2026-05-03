import { NextResponse } from 'next/server'
import { validateQris, extractQrisInfo } from '@/lib/qris'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { qrisString } = body

    if (!qrisString || !qrisString.trim()) {
      return NextResponse.json({ error: 'QRIS string is required' }, { status: 400 })
    }

    const isValid = validateQris(qrisString.trim())
    const info = extractQrisInfo(qrisString.trim())

    return NextResponse.json({
      valid: isValid,
      merchantName: info.merchantName,
      merchantCity: info.merchantCity,
      isStatic: info.isStatic,
      mode: info.isStatic ? 'Statis' : 'Dinamis',
    })
  } catch (error) {
    console.error('Failed to validate QRIS:', error)
    return NextResponse.json({ error: 'Failed to validate QRIS' }, { status: 500 })
  }
}
