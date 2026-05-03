import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { title, description, imageUrl, link, enabled, delay } = body

    const popup = await db.adPopup.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(description !== undefined && { description }),
        ...(imageUrl !== undefined && { imageUrl }),
        ...(link !== undefined && { link }),
        ...(enabled !== undefined && { enabled }),
        ...(delay !== undefined && { delay }),
      },
    })

    return NextResponse.json(popup)
  } catch (error) {
    console.error('Failed to update popup:', error)
    return NextResponse.json({ error: 'Failed to update popup' }, { status: 500 })
  }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    await db.adPopup.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete popup:', error)
    return NextResponse.json({ error: 'Failed to delete popup' }, { status: 500 })
  }
}
