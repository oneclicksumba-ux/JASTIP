import { cache } from 'react'
import { createPublicClient } from '@/lib/supabase/public'
import { SITE } from '@/lib/site'

/* ------------------------------------------------------------------ */
/* Tipe (aman diimpor sebagai `import type` dari komponen client)      */
/* ------------------------------------------------------------------ */

export type SiteSettings = {
  whatsappNumber: string
  email: string | null
  address: string | null
  serviceHours: string | null
  serviceArea: string
  instagramUrl: string | null
  facebookUrl: string | null
  tiktokUrl: string | null
  mapsEmbedUrl: string | null
  mapsUrl: string | null
}

export type Announcement = { id: string; title: string; body: string }

export type ServicePoint = {
  id: string
  name: string
  detail: string
  schedule: string | null
  mapQuery: string | null
}

export type JastipRate = {
  id: string
  title: string
  description: string | null
  /** null berarti harga disampaikan lewat WhatsApp. */
  price: number | null
  unit: string | null
}

export type SiteContent = {
  settings: SiteSettings
  announcements: Announcement[]
  servicePoints: ServicePoint[]
  rates: JastipRate[]
}

/* ------------------------------------------------------------------ */
/* Nilai cadangan: situs tetap tampil walau tabel belum dibuat         */
/* ------------------------------------------------------------------ */

const DEFAULT_SETTINGS: SiteSettings = {
  whatsappNumber: SITE.fallbackWhatsapp,
  email: null,
  address: null,
  serviceHours: null,
  serviceArea: SITE.serviceArea,
  instagramUrl: null,
  facebookUrl: null,
  tiktokUrl: null,
  mapsEmbedUrl: null,
  mapsUrl: null,
}

/* ------------------------------------------------------------------ */
/* Baris database                                                      */
/* ------------------------------------------------------------------ */

type SettingsRow = {
  whatsapp_number: string | null
  email: string | null
  address: string | null
  service_hours: string | null
  service_area: string | null
  instagram_url: string | null
  facebook_url: string | null
  tiktok_url: string | null
  maps_embed_url: string | null
  maps_url: string | null
}
type AnnouncementRow = { id: string; title: string; body: string }
type ServicePointRow = {
  id: string
  name: string
  detail: string
  schedule: string | null
  map_query: string | null
}
type RateRow = {
  id: string
  title: string
  description: string | null
  price: number | string | null
  unit: string | null
}

const clean = (value: string | null | undefined): string | null => value?.trim() || null

function logFailure(label: string, error: { message: string } | null) {
  if (error) console.error(`[site-content] gagal memuat ${label}:`, error.message)
}

/* ------------------------------------------------------------------ */
/* API                                                                 */
/* ------------------------------------------------------------------ */

/**
 * Semua konten situs yang bisa diubah dari Supabase.
 * Dibungkus cache() agar satu request tidak query dua kali.
 * RLS sudah menyaring baris yang tidak aktif/kedaluwarsa untuk publik.
 */
export const getSiteContent = cache(async (): Promise<SiteContent> => {
  const supabase = createPublicClient()

  const [settings, announcements, points, rates] = await Promise.all([
    supabase.from('site_settings').select('*').maybeSingle(),
    supabase
      .from('announcements')
      .select('id, title, body')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('starts_at', { ascending: false })
      .limit(5),
    supabase
      .from('service_points')
      .select('id, name, detail, schedule, map_query')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase
      .from('jastip_rates')
      .select('id, title, description, price, unit')
      .eq('is_active', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
  ])

  logFailure('site_settings', settings.error)
  logFailure('announcements', announcements.error)
  logFailure('service_points', points.error)
  logFailure('jastip_rates', rates.error)

  const row = settings.data as SettingsRow | null

  return {
    settings: row
      ? {
          whatsappNumber: clean(row.whatsapp_number) ?? DEFAULT_SETTINGS.whatsappNumber,
          email: clean(row.email),
          address: clean(row.address),
          serviceHours: clean(row.service_hours),
          serviceArea: clean(row.service_area) ?? DEFAULT_SETTINGS.serviceArea,
          instagramUrl: clean(row.instagram_url),
          facebookUrl: clean(row.facebook_url),
          tiktokUrl: clean(row.tiktok_url),
          mapsEmbedUrl: clean(row.maps_embed_url),
          mapsUrl: clean(row.maps_url),
        }
      : DEFAULT_SETTINGS,
    announcements: ((announcements.data ?? []) as AnnouncementRow[]).map((r) => ({
      id: r.id,
      title: r.title,
      body: r.body,
    })),
    servicePoints: ((points.data ?? []) as ServicePointRow[]).map((r) => ({
      id: r.id,
      name: r.name,
      detail: r.detail,
      schedule: clean(r.schedule),
      mapQuery: clean(r.map_query),
    })),
    rates: ((rates.data ?? []) as RateRow[]).map((r) => ({
      id: r.id,
      title: r.title,
      description: clean(r.description),
      price: r.price === null ? null : Number(r.price),
      unit: clean(r.unit),
    })),
  }
})
