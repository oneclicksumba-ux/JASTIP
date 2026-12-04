import type { Metadata } from 'next'
import { AdminDashboard } from '@/components/admin-dashboard'

export const metadata: Metadata = { title: 'Admin Bahari — Kelola Toko', description: 'Kelola katalog, titik layanan, informasi, kupon, dan laporan Jastip Bahari.' }

export default function AdminPage() {
  return <AdminDashboard />
}
