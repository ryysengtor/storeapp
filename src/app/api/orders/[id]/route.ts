import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendTelegramNotification } from '@/lib/telegram'
import { sendOrderSuccessEmail } from '@/lib/email'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status, userId } = body

    const existing = await db.order.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // At least one of status or paymentMethod must be provided
    if (!status && !body.paymentMethod) {
      return NextResponse.json(
        { error: 'Status or paymentMethod is required' },
        { status: 400 }
      )
    }

    const validStatuses = ['pending', 'paid', 'processing', 'success', 'cancelled']
    if (status && !validStatuses.includes(status)) {
      return NextResponse.json(
        { error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` },
        { status: 400 }
      )
    }

    // Validate userId if provided
    if (userId !== undefined) {
      if (userId !== null) {
        const user = await db.user.findUnique({ where: { id: userId } })
        if (!user) {
          return NextResponse.json(
            { error: 'User not found' },
            { status: 404 }
          )
        }
      }
    }

    // Prepare update data
    const updateData: Record<string, unknown> = {}
    
    if (status) {
      updateData.status = status
    }

    // Support updating paymentMethod
    if (body.paymentMethod) {
      updateData.paymentMethod = body.paymentMethod
    }

    // Include userId in update if provided (supports null to unlink)
    if (userId !== undefined) {
      updateData.userId = userId
    }
    let warning: string | null = null

    // When status changes to 'success', handle account delivery
    if (status === 'success') {
      const product = await db.product.findUnique({
        where: { id: existing.productId },
      })

      if (product) {
        if (product.type === 'premium') {
          // Find an unused account stock for this product
          const availableAccount = await db.accountStock.findFirst({
            where: {
              productId: product.id,
              isUsed: false,
            },
          })

          if (availableAccount) {
            // Assign the account stock to this order
            await db.accountStock.update({
              where: { id: availableAccount.id },
              data: {
                isUsed: true,
                orderId: existing.id,
              },
            })

            // Set account credentials on the order
            updateData.accountEmail = availableAccount.email
            updateData.accountPassword = availableAccount.password
            updateData.accountInfo = availableAccount.info
          } else {
            warning = 'No available account stock for this product. Order marked as success but no account was assigned.'
          }
        } else if (product.type === 'digital') {
          // Set download link from product
          if (product.downloadUrl) {
            updateData.downloadLink = product.downloadUrl
          } else {
            warning = 'No download URL configured for this digital product. Order marked as success but no download link was set.'
          }
        }
      }
    }

    const order = await db.order.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          select: { id: true, username: true },
        },
      },
    })

    // Send Telegram notification on status change (fire and forget)
    if (status && status !== existing.status) {
      // Fetch product and variant info for the notification
      const product = await db.product.findUnique({
        where: { id: existing.productId },
        select: { id: true, name: true, type: true },
      })
      const variant = await db.variant.findUnique({
        where: { id: existing.variantId },
        select: { id: true, name: true, price: true },
      })

      if (product && variant) {
        sendTelegramNotification({
          customerName: existing.customerName,
          customerPhone: existing.customerPhone,
          username: order.user?.username || null,
          productName: product.name,
          productType: product.type === 'premium' ? 'Aplikasi Premium' : product.type === 'digital' ? 'Produk Digital' : product.type,
          variantName: variant.name,
          paymentMethod: existing.paymentMethod,
          totalPrice: variant.price,
          transactionCode: existing.transactionCode,
          status,
          timestamp: order.updatedAt,
          previousStatus: existing.status,
          productImageUrl: product.imageUrl || null,
          orderId: existing.id,
        }).catch((err) => console.error('Telegram notification failed:', err))
      }

      // Send email notification when order is ACC'd (status = success)
      if (status === 'success' && existing.customerEmail) {
        const product = await db.product.findUnique({
          where: { id: existing.productId },
        })
        const variant = await db.variant.findUnique({
          where: { id: existing.variantId },
        })

        if (product && variant) {
          sendOrderSuccessEmail({
            customerName: existing.customerName,
            customerEmail: existing.customerEmail,
            customerPhone: existing.customerPhone,
            transactionCode: existing.transactionCode,
            productName: product.name,
            productType: product.type,
            variantName: variant.name,
            paymentMethod: existing.paymentMethod,
            totalPrice: variant.price,
            status: 'success',
            orderTime: order.updatedAt.toISOString(),
            accountEmail: (updateData.accountEmail as string) || existing.accountEmail || null,
            accountPassword: (updateData.accountPassword as string) || existing.accountPassword || null,
            accountInfo: (updateData.accountInfo as string) || existing.accountInfo || null,
            downloadLink: (updateData.downloadLink as string) || existing.downloadLink || null,
          }).catch((err) => console.error('Email notification failed:', err))
        }
      }
    }

    const response: Record<string, unknown> = { ...order }
    if (warning) {
      response.warning = warning
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Failed to update order:', error)
    return NextResponse.json(
      { error: 'Failed to update order' },
      { status: 500 }
    )
  }
}
