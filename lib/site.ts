/** Identitas dan konfigurasi SEO situs. Ubah di sini, bukan di banyak file. */

const rawUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'

export const SITE = {
  name: 'Jastip Waingapu',
  tagline: 'Kebutuhan Rumah, Lebih Dekat',
  description:
    'Jastip Waingapu: titip beli bahan pangan dan kebutuhan harian lintas pulau. Pilih produk, pesan lewat WhatsApp, kami bantu antar dengan aman.',
  /** URL utama tanpa garis miring di akhir, contoh: https://jastipwaingapu.com */
  url: rawUrl.replace(/\/+$/, ''),
  locale: 'id_ID',
  /** Gambar untuk pratinjau saat tautan dibagikan (WhatsApp, Facebook, dll.). */
  ogImage: '/jastip-ship-bright.png',
} as const
