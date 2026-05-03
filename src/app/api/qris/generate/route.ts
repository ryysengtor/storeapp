import { NextResponse } from 'next/server'
import { generateDynamicQris, generateQrisQrCode, extractQrisInfo, validateQris } from '@/lib/qris'
import { db } from '@/lib/db'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { amount, paymentMethodId } = body

    if (!amount || amount <= 0) {
      return NextResponse.json({ error: 'Amount must be greater than 0' }, { status: 400 })
    }

    // Find the QRIS payment method
    let qrisMethod = null
    if (paymentMethodId) {
      qrisMethod = await db.paymentMethod.findUnique({ where: { id: paymentMethodId } })
    }
    
    if (!qrisMethod) {
      // Try to find any enabled QRIS method
      qrisMethod = await db.paymentMethod.findFirst({ where: { type: 'qris', enabled: true } })
    }

    if (!qrisMethod) {
      return NextResponse.json({ error: 'QRIS payment method not found' }, { status: 404 })
    }

    if (!qrisMethod.qrisString) {
      return NextResponse.json({ error: 'QRIS string not configured' }, { status: 400 })
    }

    // Validate the base QRIS string
    const isValid = validateQris(qrisMethod.qrisString)
    if (!isValid) {
      return NextResponse.json({ error: 'QRIS string tidak valid. Pastikan format EMV QR sudah benar.' }, { status: 400 })
    }

    // Extract merchant info
    const info = extractQrisInfo(qrisMethod.qrisString)

    // Generate dynamic QRIS with the amount
    const dynamicQrisString = generateDynamicQris(qrisMethod.qrisString, amount)

    // Generate QR code image
    const qrCodeDataUrl = await generateQrisQrCode(dynamicQrisString, 400)

    return NextResponse.json({
      qrisString: dynamicQrisString,
      qrCode: qrCodeDataUrl,
      amount,
      merchantName: info.merchantName,
      merchantCity: info.merchantCity,
      isDynamic: qrisMethod.qrisMode === 'dynamic',
    })
  } catch (error) {
    console.error('Failed to generate QRIS:', error)
    return NextResponse.json({ error: 'Failed to generate QRIS' }, { status: 500 })
  }
}
