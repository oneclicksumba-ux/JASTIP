import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Menggabungkan class Tailwind dan menyelesaikan konflik antar-class. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const idrFormatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  maximumFractionDigits: 0,
})

/** Format angka ke Rupiah, contoh: 29000 -> "Rp 29.000". */
export function formatRupiah(value: number): string {
  return idrFormatter.format(value)
}
