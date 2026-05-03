import { NextResponse } from 'next/server'
import { testSmtpConnection, getSmtpConfig } from '@/lib/email'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { action } = body

    if (action === 'test') {
      // Test with provided config or saved config
      const config = body.config || await getSmtpConfig()
      
      if (!config || !config.mailHost) {
        return NextResponse.json({ 
          success: false, 
          message: 'Konfigurasi SMTP belum lengkap. Isi Host, Username, dan Password terlebih dahulu.' 
        })
      }

      const result = await testSmtpConnection(config)
      return NextResponse.json(result)
    }

    return NextResponse.json({ success: false, message: 'Unknown action' }, { status: 400 })
  } catch (error) {
    console.error('SMTP API error:', error)
    return NextResponse.json({ 
      success: false, 
      message: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` 
    }, { status: 500 })
  }
}

export async function GET() {
  try {
    const config = await getSmtpConfig()
    return NextResponse.json({
      configured: !!config,
      host: config?.mailHost || '',
      port: config?.mailPort || '',
      fromAddress: config?.mailFromAddress || '',
      fromName: config?.mailFromName || '',
      // Don't expose password
    })
  } catch (error) {
    return NextResponse.json({ configured: false }, { status: 500 })
  }
}
