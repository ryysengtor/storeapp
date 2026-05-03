import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId')

    const where = productId ? { productId } : {}

    const accountStocks = await db.accountStock.findMany({
      where,
      include: {
        product: {
          select: { id: true, name: true, type: true },
        },
        order: {
          select: {
            id: true,
            transactionCode: true,
            customerName: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    // Group by product if no specific productId filter
    if (!productId) {
      const grouped = accountStocks.reduce(
        (acc, stock) => {
          const key = stock.productId
          if (!acc[key]) {
            acc[key] = {
              product: stock.product,
              stocks: [],
            }
          }
          acc[key].stocks.push(stock)
          return acc
        },
        {} as Record<string, { product: typeof accountStocks[0]['product']; stocks: typeof accountStocks }>
      )

      return NextResponse.json({
        grouped: Object.values(grouped),
        all: accountStocks,
      })
    }

    return NextResponse.json({ all: accountStocks })
  } catch (error) {
    console.error('Failed to fetch account stocks:', error)
    return NextResponse.json(
      { error: 'Failed to fetch account stocks' },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password, info, productId } = body

    if (!email || !password || !productId) {
      return NextResponse.json(
        { error: 'Required fields: email, password, productId' },
        { status: 400 }
      )
    }

    // Verify product exists
    const product = await db.product.findUnique({ where: { id: productId } })
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    const accountStock = await db.accountStock.create({
      data: {
        email,
        password,
        info: info || null,
        productId,
      },
      include: {
        product: {
          select: { id: true, name: true, type: true },
        },
      },
    })

    return NextResponse.json(accountStock, { status: 201 })
  } catch (error) {
    console.error('Failed to create account stock:', error)
    return NextResponse.json(
      { error: 'Failed to create account stock' },
      { status: 500 }
    )
  }
}
