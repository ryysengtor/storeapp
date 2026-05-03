import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendTelegramUserActivity } from '@/lib/telegram'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, password } = body

    // Validate input
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      )
    }

    if (username.length < 3) {
      return NextResponse.json(
        { error: 'Username must be at least 3 characters' },
        { status: 400 }
      )
    }

    if (password.length < 4) {
      return NextResponse.json(
        { error: 'Password must be at least 4 characters' },
        { status: 400 }
      )
    }

    // Check if username already exists
    const existingUser = await db.user.findUnique({ where: { username } })
    if (existingUser) {
      return NextResponse.json(
        { error: 'Username already exists' },
        { status: 409 }
      )
    }

    // Hash password with base64 encoding
    const encodedPassword = Buffer.from(password).toString('base64')

    // Create user
    const user = await db.user.create({
      data: {
        username,
        password: encodedPassword,
      },
    })

    // Generate token: base64 of userId:username
    const token = Buffer.from(`${user.id}:${user.username}`).toString('base64')

    // Send Telegram notification (fire and forget)
    sendTelegramUserActivity({
      type: 'register',
      username: user.username,
      details: 'User baru terdaftar',
    }).catch((err) => console.error('Telegram user activity notification failed:', err))

    return NextResponse.json(
      {
        id: user.id,
        username: user.username,
        token,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Failed to register:', error)
    return NextResponse.json(
      { error: 'Failed to register' },
      { status: 500 }
    )
  }
}
