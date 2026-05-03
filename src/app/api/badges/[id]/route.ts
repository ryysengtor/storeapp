import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, icon, color, gradientFrom, gradientTo, iconType, gifUrl } = body

    const existing = await db.badge.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Badge not found' },
        { status: 404 }
      )
    }

    const badge = await db.badge.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        icon: icon !== undefined ? icon : existing.icon,
        color: color ?? existing.color,
        gradientFrom: gradientFrom !== undefined ? gradientFrom : existing.gradientFrom,
        gradientTo: gradientTo !== undefined ? gradientTo : existing.gradientTo,
        iconType: iconType ?? existing.iconType,
        gifUrl: gifUrl !== undefined ? gifUrl : existing.gifUrl,
      },
    })

    return NextResponse.json(badge)
  } catch (error) {
    console.error('Failed to update badge:', error)
    return NextResponse.json(
      { error: 'Failed to update badge' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await db.badge.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Badge not found' },
        { status: 404 }
      )
    }

    await db.badge.delete({ where: { id } })

    return NextResponse.json({ message: 'Badge deleted successfully' })
  } catch (error) {
    console.error('Failed to delete badge:', error)
    return NextResponse.json(
      { error: 'Failed to delete badge' },
      { status: 500 }
    )
  }
}
