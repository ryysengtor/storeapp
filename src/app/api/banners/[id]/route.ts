import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const banner = await db.banner.findUnique({ where: { id } })
    if (!banner) {
      return NextResponse.json({ error: 'Banner not found' }, { status: 404 })
    }

    return NextResponse.json(banner)
  } catch (error) {
    console.error('Failed to fetch banner:', error)
    return NextResponse.json({ error: 'Failed to fetch banner' }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()

    const existing = await db.banner.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Banner not found' }, { status: 404 })
    }

    const banner = await db.banner.update({
      where: { id },
      data: {
        imageUrl: body.imageUrl ?? existing.imageUrl,
        title: body.title !== undefined ? body.title : existing.title,
        link: body.link !== undefined ? body.link : existing.link,
        order: body.order !== undefined ? body.order : existing.order,
        enabled: body.enabled !== undefined ? body.enabled : existing.enabled,
      },
    })

    return NextResponse.json(banner)
  } catch (error) {
    console.error('Failed to update banner:', error)
    return NextResponse.json({ error: 'Failed to update banner' }, { status: 500 })
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const existing = await db.banner.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json({ error: 'Banner not found' }, { status: 404 })
    }

    await db.banner.delete({ where: { id } })
    return NextResponse.json({ message: 'Banner deleted successfully' })
  } catch (error) {
    console.error('Failed to delete banner:', error)
    return NextResponse.json({ error: 'Failed to delete banner' }, { status: 500 })
  }
}
