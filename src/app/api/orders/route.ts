import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendTelegramNotification } from '@/lib/telegram'
import crypto from 'crypto'

function generateTransactionCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(crypto.randomInt(chars.length))
  }
  return `TRX-${result}`
}

export async function GET() {
  try {
    const orders = await db.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, username: true },
        },
      },
    })

    // Enrich orders with product, variant, and account delivery info
    const enrichedOrders = await Promise.all(
      orders.map(async (order) => {
        const product = await db.product.findUnique({
          where: { id: order.productId },
          select: { id: true, name: true, imageUrl: true, type: true, downloadUrl: true },
        })
        const variant = await db.variant.findUnique({
          where: { id: order.variantId },
          select: { id: true, name: true, duration: true, price: true },
        })
        return {
          ...order,
          product,
          variant,
          // Account delivery info is already on the order model
          // (accountEmail, accountPassword, accountInfo, downloadLink)
        }
      })
    )

    return NextResponse.json(enrichedOrders)
  } catch (error) {
    console.error('Failed to fetch orders:', error)
    return NextResponse.json(
      { error: 'Failed to fetch orders' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { customerName, customerPhone, paymentMethod, productId, variantId, userId } = body

    if (!customerName || !customerPhone || !paymentMethod || !productId || !variantId) {
      return NextResponse.json(
        { error: 'All fields are required: customerName, customerPhone, paymentMethod, productId, variantId' },
        { status: 400 }
      )
    }

    // Validate userId if provided
    if (userId) {
      const user = await db.user.findUnique({ where: { id: userId } })
      if (!user) {
        return NextResponse.json(
          { error: 'User not found' },
          { status: 404 }
        )
      }
    }

    // Verify product and variant exist
    const product = await db.product.findUnique({ where: { id: productId } })
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    const variant = await db.variant.findUnique({ where: { id: variantId } })
    if (!variant) {
      return NextResponse.json(
        { error: 'Variant not found' },
        { status: 404 }
      )
    }

    // Generate unique transaction code
    let transactionCode = generateTransactionCode()
    let existingOrder = await db.order.findUnique({ where: { transactionCode } })
    while (existingOrder) {
      transactionCode = generateTransactionCode()
      existingOrder = await db.order.findUnique({ where: { transactionCode } })
    }

    const order = await db.order.create({
      data: {
        transactionCode,
        customerName,
        customerPhone,
        paymentMethod,
        productId,
        variantId,
        status: 'pending',
        ...(userId ? { userId } : {}),
      },
      include: {
        user: {
          select: { id: true, username: true },
        },
      },
    })

    // Send Telegram notification (fire and forget, don't block the response)
    sendTelegramNotification({
      customerName,
      customerPhone,
      username: order.user?.username || null,
      productName: product.name,
      productType: product.type === 'premium' ? 'Aplikasi Premium' : product.type === 'digital' ? 'Produk Digital' : product.type,
      variantName: variant.name,
      paymentMethod,
      totalPrice: variant.price,
      transactionCode,
      status: 'pending',
      timestamp: order.createdAt,
      productImageUrl: product.imageUrl || null,
      orderId: order.id,
    }).catch((err) => console.error('Telegram notification failed:', err))

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    console.error('Failed to create order:', error)
    return NextResponse.json(
      { error: 'Failed to create order' },
      { status: 500 }
    )
  }
}
