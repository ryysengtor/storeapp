import { NextResponse } from 'next/server'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'

export async function POST(request: Request) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    // Validate file type
    const imageTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml']
    const audioTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/x-mpeg']
    const allowedTypes = [...imageTypes, ...audioTypes]
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type. Only images and audio files are allowed.' }, { status: 400 })
    }

    const isAudio = audioTypes.includes(file.type)

    // Validate file size (max 5MB for images, 20MB for audio)
    const maxSize = isAudio ? 20 * 1024 * 1024 : 5 * 1024 * 1024
    if (file.size > maxSize) {
      return NextResponse.json({ error: `File too large. Max ${isAudio ? '20MB' : '5MB'}.` }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    // Generate unique filename
    const ext = file.name.split('.').pop() || (isAudio ? 'mp3' : 'png')
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${ext}`

    // Ensure upload directory exists
    const subDir = isAudio ? 'music' : 'products'
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', subDir)
    await mkdir(uploadDir, { recursive: true })

    // Write file
    const filePath = path.join(uploadDir, uniqueName)
    await writeFile(filePath, buffer)

    // Return the public URL path
    const publicUrl = `/uploads/${subDir}/${uniqueName}`

    return NextResponse.json({ url: publicUrl }, { status: 201 })
  } catch (error) {
    console.error('Failed to upload file:', error)
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 })
  }
}
