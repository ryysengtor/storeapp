import { NextResponse } from 'next/server'
import { db } from '@/lib/db'

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('Authorization')

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'Authorization token is required' },
        { status: 401 }
      )
    }

    const token = authHeader.substring(7)

    // Decode token: base64 of userId:username
    let decoded: string
    try {
      decoded = Buffer.from(token, 'base64').toString('utf-8')
    } catch {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    const [userId, username] = decoded.split(':')

    if (!userId || !username) {
      return NextResponse.json(
        { error: 'Invalid token format' },
        { status: 401 }
      )
    }

    // Find user in DB
    const user = await db.user.findUnique({ where: { id: userId } })

    if (!user || user.username !== username) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    return NextResponse.json({
      id: user.id,
      username: user.username,
      createdAt: user.createdAt,
    })
  } catch (error) {
    console.error('Failed to get user info:', error)
    return NextResponse.json(
      { error: 'Failed to get user info' },
      { status: 500 }
    )
  }
}
