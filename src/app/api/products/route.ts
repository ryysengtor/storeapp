import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET() {
  try {
    const products = await db.product.findMany({
      include: {
        category: true,
        badges: {
          include: {
            badge: true,
          },
        },
        variants: true,
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(products)
  } catch (error) {
    console.error('Failed to fetch products:', error)
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, description, usage, imageUrl, type, downloadUrl, categoryId, badges, variants } = body

    if (!name) {
      return NextResponse.json(
        { error: 'Product name is required' },
        { status: 400 }
      )
    }

    const product = await db.product.create({
      data: {
        name,
        description: description || null,
        usage: usage || null,
        imageUrl: imageUrl || null,
        type: type || 'premium',
        downloadUrl: downloadUrl || null,
        categoryId: categoryId || null,
        badges: badges?.length
          ? {
              create: badges.map((badgeId: string) => ({
                badgeId,
              })),
            }
          : undefined,
        variants: variants?.length
          ? {
              create: variants.map((v: { name: string; duration: number; price: number }) => ({
                name: v.name,
                duration: v.duration,
                price: v.price,
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        badges: { include: { badge: true } },
        variants: true,
      },
    })

    return NextResponse.json(product, { status: 201 })
  } catch (error) {
    console.error('Failed to create product:', error)
    return NextResponse.json(
      { error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
