/** Identitas dan konfigurasi SEO situs. Ubah di sini, bukan di banyak file. */

const rawUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export const SITE = {
  name: 'Jastip Waingapu',
  tagline: 'Jastip Sumba Timur untuk Kebutuhan Harian',
  description:
    'Jastip Waingapu melayani titip beli bahan pangan dan kebutuhan harian lintas pulau untuk Waingapu dan Sumba Timur. Pilih produk, pesan lewat WhatsApp.',
  /** URL utama tanpa garis miring di akhir, contoh: https://jastipwaingapu.oneclicksumba.web.id */
  url: rawUrl.replace(/\/+$/, ''),
  locale: 'id_ID',
  /** Gambar untuk pratinjau saat tautan dibagikan (WhatsApp, Facebook, dll.). */
  ogImage: '/jastip-ship-bright.png',
  /** Logo di folder public. Samakan huruf besar/kecilnya persis dengan nama file. */
  logo: '/Jastip-icon.png',
  serviceArea: 'Waingapu, Sumba Timur',
  /** Dipakai bila data di Supabase belum ada atau gagal dimuat. */
  fallbackWhatsapp: '+62 821-4449-2032',
} as const
