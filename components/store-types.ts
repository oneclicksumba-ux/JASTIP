export type Product = { id: string; name: string; category: string; price: number; unit: string; stock: number; description: string; image: string; tag?: string }
export type Location = { id: string; name: string; detail: string; schedule: string; map: string }
export type Notice = { id: string; title: string; text: string; date: string }
export type Coupon = { id: string; code: string; discount: number; detail: string; active: boolean }

export const initialProducts: Product[] = [
  { id: 'eggs', name: 'Telur Ayam Negeri', category: 'Kebutuhan harian', price: 29000, unit: 'rak / 30 butir', stock: 24, description: 'Telur pilihan segar, bersih, dan utuh. Cocok untuk stok dapur keluarga.', image: '/jastip-products.png', tag: 'Favorit' },
  { id: 'beef', name: 'Daging Sapi Frozen', category: 'Frozen food', price: 89000, unit: '500 gram', stock: 12, description: 'Potongan daging sapi pilihan dalam kemasan higienis, dijaga tetap beku.', image: '/jastip-products.png', tag: 'Tetap dingin' },
  { id: 'chicken', name: 'Ayam Potong Frozen', category: 'Frozen food', price: 42000, unit: 'ekor', stock: 18, description: 'Ayam segar siap olah, dikemas rapat dan dikirim dengan rantai dingin.', image: '/jastip-products.png' },
  { id: 'fish', name: 'Ikan Laut Pilihan', category: 'Hasil laut', price: 56000, unit: '500 gram', stock: 9, description: 'Hasil laut pilihan, dibekukan segar untuk menjaga kualitas dan rasa.', image: '/jastip-products.png', tag: 'Pilihan hari ini' },
]
export const initialLocations: Location[] = [
  { id: 'central', name: 'Titik Antar Kota', detail: 'Pelabuhan & area pusat kota', schedule: 'Senin – Sabtu, 08.00–17.00', map: 'Pelabuhan Indonesia' },
  { id: 'north', name: 'Titik Ambil Utara', detail: 'Hubungi kami untuk alamat lengkap', schedule: 'Setiap hari, berdasarkan janji', map: 'Indonesia' },
]
export const initialNotices: Notice[] = [{ id: 'notice1', title: 'Jadwal kapal minggu ini', text: 'Pemesanan untuk keberangkatan akhir pekan ditutup setiap Jumat pukul 12.00.', date: 'INFO PENGIRIMAN' }]
export const initialCoupons: Coupon[] = [{ id: 'HEMAT10', code: 'HEMAT10', discount: 10, detail: 'Diskon 10% untuk pesanan pertama', active: true }]
