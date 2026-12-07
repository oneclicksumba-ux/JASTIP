import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Client Supabase untuk membaca data publik (katalog) di server.
 * Memakai anon key, sehingga akses sepenuhnya dibatasi oleh RLS
 * (products_public_read dan categories_public_read).
 * Tanpa sesi/cookie, jadi halaman tetap bisa di-cache (ISR).
 */
export function createPublicClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY

  if (!url || !key) {
    throw new Error(
      'Env Supabase belum lengkap: NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY (atau NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY).',
    )
  }

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}
