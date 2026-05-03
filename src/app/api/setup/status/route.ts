import { NextResponse } from 'next/server'
import { isSupabaseConfigured, getSupabaseAdmin } from '@/lib/supabase'

export async function GET() {
  try {
    const configured = isSupabaseConfigured()

    if (!configured) {
      return NextResponse.json({
        configured: false,
        connected: false,
      })
    }

    // Try to query the settings table to verify the connection works
    try {
      const admin = getSupabaseAdmin()
      const { error } = await admin
        .from('settings')
        .select('key', { count: 'exact', head: true })

      if (error) {
        return NextResponse.json({
          configured: true,
          connected: false,
          error: error.message,
        })
      }

      return NextResponse.json({
        configured: true,
        connected: true,
      })
    } catch (connErr) {
      return NextResponse.json({
        configured: true,
        connected: false,
        error: String(connErr),
      })
    }
  } catch (err) {
    return NextResponse.json(
      {
        configured: false,
        connected: false,
        error: String(err),
      },
      { status: 500 }
    )
  }
}
