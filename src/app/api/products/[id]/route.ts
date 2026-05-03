import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const product = await db.product.findUnique({
      where: { id },
      include: {
        category: true,
        badges: {
          include: {
            badge: true,
          },
        },
        variants: true,
      },
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(product)
  } catch (error) {
    console.error('Failed to fetch product:', error)
    return NextResponse.json(
      { error: 'Failed to fetch product' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, description, usage, imageUrl, type, downloadUrl, categoryId, badges, variants } = body

    const existing = await db.product.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Update product with badges and variants
    // First, delete existing badges and variants
    await db.productBadge.deleteMany({ where: { productId: id } })
    await db.variant.deleteMany({ where: { productId: id } })

    const product = await db.product.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        description: description !== undefined ? description : existing.description,
        usage: usage !== undefined ? usage : existing.usage,
        imageUrl: imageUrl !== undefined ? imageUrl : existing.imageUrl,
        type: type !== undefined ? type : existing.type,
        downloadUrl: downloadUrl !== undefined ? downloadUrl : existing.downloadUrl,
        categoryId: categoryId !== undefined ? categoryId : existing.categoryId,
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

    return NextResponse.json(product)
  } catch (error) {
    console.error('Failed to update product:', error)
    return NextResponse.json(
      { error: 'Failed to update product' },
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

    const existing = await db.product.findUnique({ where: { id } })
    if (!existing) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Cascade delete handles ProductBadge and Variant
    await db.product.delete({ where: { id } })

    return NextResponse.json({ message: 'Product deleted successfully' })
  } catch (error) {
    console.error('Failed to delete product:', error)
    return NextResponse.json(
      { error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
