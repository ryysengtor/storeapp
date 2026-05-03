import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.paymentMethod.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Payment method not found' }, { status: 404 })
    }

    const method = await db.paymentMethod.update({
      where: { id },
      data: {
        type: body.type ?? existing.type,
        name: body.name ?? existing.name,
        icon: body.icon !== undefined ? body.icon : existing.icon,
        accountNo: body.accountNo !== undefined ? body.accountNo : existing.accountNo,
        accountName: body.accountName !== undefined ? body.accountName : existing.accountName,
        imageUrl: body.imageUrl !== undefined ? body.imageUrl : existing.imageUrl,
        qrisString: body.qrisString !== undefined ? body.qrisString : existing.qrisString,
        qrisMode: body.qrisMode !== undefined ? body.qrisMode : existing.qrisMode,
        color: body.color !== undefined ? body.color : existing.color,
        enabled: body.enabled !== undefined ? body.enabled : existing.enabled,
        order: body.order !== undefined ? body.order : existing.order,
      },
    })

    return NextResponse.json(method)
  } catch (error) {
    console.error('Failed to update payment method:', error)
    return NextResponse.json({ error: 'Failed to update payment method' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await db.paymentMethod.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Payment method not found' }, { status: 404 })
    }

    await db.paymentMethod.delete({ where: { id } })
    return NextResponse.json({ message: 'Payment method deleted successfully' })
  } catch (error) {
    console.error('Failed to delete payment method:', error)
    return NextResponse.json({ error: 'Failed to delete payment method' }, { status: 500 })
  }
}
