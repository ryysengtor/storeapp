import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { uploadToStorage, isSupabaseConfigured, STORAGE_BUCKETS, getStorageUrl } from '@/lib/supabase'

const FOLDER_TO_BUCKET: Record<string, string> = {
  products: STORAGE_BUCKETS.PRODUCTS,
  banners: STORAGE_BUCKETS.BANNERS,
  qris: STORAGE_BUCKETS.QRIS,
  popup: STORAGE_BUCKETS.POPUP,
  music: STORAGE_BUCKETS.MUSIC,
}

export async function POST(request: Request) {
  try {
    // Check Supabase configuration first
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: 'Supabase Storage not configured' },
        { status: 503 }
      )
    }

    const formData = await request.formData()
    const file = formData.get('file') as File | null
    const folder = (formData.get('folder') as string) || 'products'

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type (images + audio)
    const allowedTypes = [
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/gif',
      'image/webp',
      'image/svg+xml',
      'audio/mpeg',
      'audio/mp3',
    ]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    // Validate file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 })
    }

    // Generate unique filename with crypto + timestamp
    const ext = file.name.includes('.') ? '.' + file.name.split('.').pop() : '.png'
    const filename = `${crypto.randomBytes(8).toString('hex')}-${Date.now()}${ext}`
    const storagePath = `${folder}/${filename}`

    // Map folder to appropriate bucket
    const bucket = FOLDER_TO_BUCKET[folder] || STORAGE_BUCKETS.UPLOADS

    // Upload to Supabase Storage
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const result = await uploadToStorage(bucket, storagePath, buffer, file.type)

    if (!result.success) {
      console.error('Supabase upload failed:', result.error)
      return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
    }

    // Return the public URL from Supabase
    const url = result.url || getStorageUrl(bucket, storagePath)
    return NextResponse.json({ url, filename })
  } catch (error) {
    console.error('Upload error:', error)
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 })
  }
}
