import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const users = await db.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        orders: true,
      },
    })

    // Enrich each user's orders with product and variant info
    const enrichedUsers = await Promise.all(
      users.map(async (user) => {
        const enrichedOrders = await Promise.all(
          user.orders.map(async (order) => {
            const product = await db.product.findUnique({
              where: { id: order.productId },
              select: { id: true, name: true, imageUrl: true, type: true },
            })
            const variant = await db.variant.findUnique({
              where: { id: order.variantId },
              select: { id: true, name: true, duration: true, price: true },
            })
            return {
              ...order,
              product,
              variant,
            }
          })
        )
        return {
          id: user.id,
          username: user.username,
          password: user.password,
          createdAt: user.createdAt,
          orders: enrichedOrders,
        }
      })
    )

    return NextResponse.json(enrichedUsers)
  } catch (error) {
    console.error('Failed to fetch users:', error)
    return NextResponse.json(
      { error: 'Failed to fetch users' },
      { status: 500 }
    )
  }
}
