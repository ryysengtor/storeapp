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
      select: { id: true, name: true, imageUrl: true, type: true, downloadUrl: true },
    })

    const variant = await db.variant.findUnique({
      where: { id: order.variantId },
      select: { id: true, name: true, duration: true, price: true },
    })

    const isOrderSuccess = order.status === 'success'

    // Determine account credentials (only for premium products with success status)
    let accountCredentials: { accountEmail: string; accountPassword: string; accountInfo: string | null } | null = null
    if (product?.type === 'premium' && isOrderSuccess) {
      accountCredentials = {
        accountEmail: order.accountEmail ?? '',
        accountPassword: order.accountPassword ?? '',
        accountInfo: order.accountInfo ?? null,
      }
    }

    // Determine download link (for digital products with success status)
    let downloadLink: string | null = null
    if (product?.type === 'digital' && isOrderSuccess) {
      // Prefer order-level downloadLink, fallback to product downloadUrl
      downloadLink = order.downloadLink ?? product.downloadUrl ?? null
    }

    return NextResponse.json({
      ...order,
      product: product ? {
        id: product.id,
        name: product.name,
        imageUrl: product.imageUrl,
        type: product.type,
      } : null,
      variant,
      accountCredentials,
      downloadLink,
    })
  } catch (error) {
    console.error('Failed to check order status:', error)
    return NextResponse.json(
      { error: 'Failed to check order status' },
      { status: 500 }
    )
  }
}
