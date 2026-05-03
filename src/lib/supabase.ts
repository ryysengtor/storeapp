import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Lazy-initialized Supabase clients
let _supabase: SupabaseClient | null = null
let _supabaseAdmin: SupabaseClient | null = null

function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || ''
}

function getSupabaseAnonKey(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
}

function getSupabaseServiceKey(): string {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || ''
}

// Client-side Supabase (anon key, respects RLS) - lazy init
export function getSupabase(): SupabaseClient {
  if (!_supabase) {
    const url = getSupabaseUrl()
    const key = getSupabaseAnonKey()
    if (url && key) {
      _supabase = createClient(url, key)
    } else {
      // Return a no-op client that won't crash
      _supabase = createClient('https://placeholder.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder')
    }
  }
  return _supabase
}

// Admin/server-side Supabase (service role key, bypasses RLS) - lazy init
export function getSupabaseAdmin(): SupabaseClient {
  if (!_supabaseAdmin) {
    const url = getSupabaseUrl()
    const key = getSupabaseServiceKey()
    if (url && key) {
      _supabaseAdmin = createClient(url, key, {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      })
    } else {
      // Return a no-op client that won't crash
      _supabaseAdmin = createClient('https://placeholder.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder')
    }
  }
  return _supabaseAdmin
}

// Storage bucket names
export const STORAGE_BUCKETS = {
  PRODUCTS: 'products',
  BANNERS: 'banners',
  QRIS: 'qris',
  POPUP: 'popup',
  MUSIC: 'music',
  UPLOADS: 'uploads',
} as const

// Helper to check if Supabase is configured
export function isSupabaseConfigured(): boolean {
  return !!(getSupabaseUrl() && getSupabaseServiceKey())
}

// Helper to get public URL for a storage file
export function getStorageUrl(bucket: string, path: string): string {
  if (!getSupabaseUrl()) return path
  if (path.startsWith('http')) return path
  const { data } = getSupabaseAdmin().storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

// Upload file to Supabase Storage
export async function uploadToStorage(
  bucket: string,
  path: string,
  file: Buffer | File,
  contentType?: string
): Promise<{ success: boolean; url?: string; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase not configured' }
  }

  try {
    const { error } = await getSupabaseAdmin().storage
      .from(bucket)
      .upload(path, file, {
        contentType: contentType || 'application/octet-stream',
        upsert: true,
      })

    if (error) {
      return { success: false, error: error.message }
    }

    const url = getStorageUrl(bucket, path)
    return { success: true, url }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}

// Delete file from Supabase Storage
export async function deleteFromStorage(
  bucket: string,
  paths: string[]
): Promise<{ success: boolean; error?: string }> {
  if (!isSupabaseConfigured()) {
    return { success: false, error: 'Supabase not configured' }
  }

  try {
    const { error } = await getSupabaseAdmin().storage.from(bucket).remove(paths)
    if (error) {
      return { success: false, error: error.message }
    }
    return { success: true }
  } catch (err) {
    return { success: false, error: String(err) }
  }
}
