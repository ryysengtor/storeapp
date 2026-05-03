import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { sendTelegramUserActivity } from '@/lib/telegram'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { username, password } = body

    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username and password are required' },
        { status: 400 }
      )
    }

    // Find user by username
    const user = await db.user.findUnique({ where: { username } })

    if (!user) {
      return NextResponse.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      )
    }

    // Compare encoded password
    const encodedPassword = Buffer.from(password).toString('base64')
    if (user.password !== encodedPassword) {
      return NextResponse.json(
        { error: 'Invalid username or password' },
        { status: 401 }
      )
    }

    // Generate token: base64 of userId:username
    const token = Buffer.from(`${user.id}:${user.username}`).toString('base64')

    // Send Telegram notification (fire and forget)
    sendTelegramUserActivity({
      type: 'login',
      username: user.username,
    }).catch((err) => console.error('Telegram user activity notification failed:', err))

    return NextResponse.json({
      id: user.id,
      username: user.username,
      token,
    })
  } catch (error) {
    console.error('Failed to login:', error)
    return NextResponse.json(
      { error: 'Failed to login' },
      { status: 500 }
    )
  }
}
