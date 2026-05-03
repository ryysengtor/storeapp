import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

// Fetch all payment methods
export async function GET() {
  try {
    const methods = await db.paymentMethod.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    })
    return NextResponse.json(methods)
  } catch (error) {
    console.error('Failed to fetch payment methods:', error)
    return NextResponse.json({ error: 'Failed to fetch payment methods' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, name, icon, accountNo, accountName, imageUrl, qrisString, qrisMode, color, enabled, order } = body

    if (!type || !name) {
      return NextResponse.json({ error: 'Type and name are required' }, { status: 400 })
    }

    const method = await db.paymentMethod.create({
      data: {
        type,
        name,
        icon: icon || null,
        accountNo: accountNo || null,
        accountName: accountName || null,
        imageUrl: imageUrl || null,
        qrisString: qrisString || null,
        qrisMode: qrisMode || 'static',
        color: color || null,
        enabled: enabled !== undefined ? enabled : true,
        order: order || 0,
      },
    })

    return NextResponse.json(method, { status: 201 })
  } catch (error) {
    console.error('Failed to create payment method:', error)
    return NextResponse.json({ error: 'Failed to create payment method' }, { status: 500 })
  }
}
