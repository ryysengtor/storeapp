import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import crypto from 'crypto'
import { uploadToStorage, isSupabaseConfigured, STORAGE_BUCKETS } from '@/lib/supabase'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || 'products'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp', 'image/svg+xml', 'audio/mpeg', 'audio/mp3']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })
    }

    // Generate unique filename
    const ext = path.extname(file.name) || '.png'
    const filename = `${crypto.randomBytes(8).toString('hex')}-${Date.now()}${ext}`
    const storagePath = `${folder}/${filename}`

    // Try Supabase Storage first
    if (isSupabaseConfigured()) {
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const bucket = STORAGE_BUCKETS.UPLOADS
      const result = await uploadToStorage(bucket, storagePath, buffer, file.type)

      if (result.success && result.url) {
        return NextResponse.json({ url: result.url, filename })
      }
      // If Supabase upload fails, fall through to local storage
      console.warn('Supabase upload failed, falling back to local:', result.error)
    }

    // Local file system fallback
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const uploadDir = path.join(process.cwd(), 'public', 'uploads', folder)
    await mkdir(uploadDir, { recursive: true })

    const filePath = path.join(uploadDir, filename)
    await writeFile(filePath, buffer)

    const url = `/uploads/${folder}/${filename}`
    return NextResponse.json({ url, filename })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
