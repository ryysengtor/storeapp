import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const badges = await db.badge.findMany({
      include: {
        products: {
          include: {
            product: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(badges)
  } catch (error) {
    console.error('Failed to fetch badges:', error)
    return NextResponse.json(
      { error: 'Failed to fetch badges' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, icon, color, gradientFrom, gradientTo, iconType, gifUrl } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Badge name is required' },
        { status: 400 }
      )
    }

    const badge = await db.badge.create({
      data: {
        name,
        icon: icon || null,
        color: color || '#FF6B6B',
        gradientFrom: gradientFrom || null,
        gradientTo: gradientTo || null,
        iconType: iconType || 'emoji',
        gifUrl: gifUrl || null,
      },
    })

    return NextResponse.json(badge, { status: 201 })
  } catch (error) {
    console.error('Failed to create badge:', error)
    return NextResponse.json(
      { error: 'Failed to create badge' },
      { status: 500 }
    )
  }
}
