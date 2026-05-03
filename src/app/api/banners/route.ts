import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const banners = await db.banner.findMany({
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    })
    return NextResponse.json(banners)
  } catch (error) {
    console.error('Failed to fetch banners:', error)
    return NextResponse.json({ error: 'Failed to fetch banners' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { imageUrl, title, link, order, enabled } = body

    if (!imageUrl) {
      return NextResponse.json({ error: 'Image URL is required' }, { status: 400 })
    }

    const banner = await db.banner.create({
      data: {
        imageUrl,
        title: title || null,
        link: link || null,
        order: order || 0,
        enabled: enabled !== undefined ? enabled : true,
      },
    })

    return NextResponse.json(banner, { status: 201 })
  } catch (error) {
    console.error('Failed to create banner:', error)
    return NextResponse.json({ error: 'Failed to create banner' }, { status: 500 })
  }
}
