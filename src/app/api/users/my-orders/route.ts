import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authorization token is required' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)

    // Decode token: base64 of userId:username
    let decoded: string
    try {
      decoded = Buffer.from(token, 'base64').toString('utf-8')
    } catch {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const [userId, username] = decoded.split(':')

    if (!userId || !username) {
      return NextResponse.json(
        { error: 'Invalid token format' },
        { status: 401 }
      )
    }

    // Verify user exists
    const user = await db.user.findUnique({ where: { id: userId } })

    if (!user || user.username !== username) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    // Find all orders for this user, ordered by createdAt desc
    const orders = await db.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    })

    // Enrich each order with product and variant info
    const enrichedOrders = await Promise.all(
      orders.map(async (order) => {
        const product = await db.product.findUnique({
          where: { id: order.productId },
          select: { id: true, name: true, imageUrl: true, type: true },
        })
        const variant = await db.variant.findUnique({
          where: { id: order.variantId },
          select: { id: true, name: true, duration: true, price: true },
        })

        const isOrderSuccess = order.status === 'success'

        // For successful orders: strip sensitive fields, add emailSent flag
        if (isOrderSuccess) {
          const {
            accountEmail: _accountEmail,
            accountPassword: _accountPassword,
            accountInfo: _accountInfo,
            downloadLink: _downloadLink,
            ...safeOrder
          } = order
          return {
            ...safeOrder,
            product,
            variant,
            emailSent: true,
          }
        }

        // For non-success orders: keep all fields (so "waiting for admin" messages work)
        return {
          ...order,
          product,
          variant,
        }
      })
    )

    return NextResponse.json(enrichedOrders)
  } catch (error) {
    console.error('Failed to fetch user orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch user orders' },
      { status: 500 }
    )
  }
}
