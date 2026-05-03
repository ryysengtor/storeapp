import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const accountStock = await db.accountStock.findUnique({
      where: { id },
    })

    if (!accountStock) {
      return NextResponse.json(
        { error: 'Account stock not found' },
        { status: 404 }
      )
    }

    if (accountStock.isUsed) {
      return NextResponse.json(
        { error: 'Cannot delete an account stock that is already assigned to an order' },
        { status: 400 }
      )
    }

    await db.accountStock.delete({ where: { id } })

    return NextResponse.json({ message: 'Account stock deleted successfully' })
  } catch (error) {
    console.error('Failed to delete account stock:', error)
    return NextResponse.json(
      { error: 'Failed to delete account stock' },
      { status: 500 }
    )
  }
}
