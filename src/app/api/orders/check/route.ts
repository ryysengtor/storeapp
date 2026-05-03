import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')

    if (!code) {
      return NextResponse.json(
        { error: 'Transaction code is required' },
        { status: 400 }
      )
    }

    const order = await db.order.findUnique({
      where: { transactionCode: code },
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    const product = await db.product.findUnique({
      where: { id: order.productId },
      select: { id: true, name: true, imageUrl: true },
    })

    const variant = await db.variant.findUnique({
      where: { id: order.variantId },
      select: { id: true, name: true, duration: true, price: true },
    })

    return NextResponse.json({
      ...order,
      product,
      variant,
    })
  } catch (error) {
    console.error('Failed to check order status:', error)
    return NextResponse.json(
      { error: 'Failed to check order status' },
      { status: 500 }
    )
  }
}
