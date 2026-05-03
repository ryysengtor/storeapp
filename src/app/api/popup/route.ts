import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const popups = await db.adPopup.findMany({
      orderBy: [{ createdAt: 'desc' }],
    })
    return NextResponse.json(popups)
  } catch (error) {
    console.error('Failed to fetch popups:', error)
    return NextResponse.json({ error: 'Failed to fetch popups' }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { title, description, imageUrl, link, enabled, delay } = body

    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 })
    }

    const popup = await db.adPopup.create({
      data: {
        title,
        description: description || null,
        imageUrl: imageUrl || null,
        link: link || null,
        enabled: enabled !== undefined ? enabled : false,
        delay: delay || 2000,
      },
    })

    return NextResponse.json(popup, { status: 201 })
  } catch (error) {
    console.error('Failed to create popup:', error)
    return NextResponse.json({ error: 'Failed to create popup' }, { status: 500 })
  }
}
