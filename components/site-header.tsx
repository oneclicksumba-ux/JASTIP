'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { ArrowRight, Menu, X } from 'lucide-react'
import { BrandLink } from './brand-logo'

const NAV_ITEMS = [
  { href: '/#produk', label: 'Produk' },
  { href: '/jastip', label: 'Jastip' },
  { href: '/#cara-pesan', label: 'Cara pesan' },
  { href: '/#lokasi', label: 'Lokasi' },
  { href: '/#tentang', label: 'Tentang kami' },
] as const

/** Header bersama untuk beranda dan halaman lain. */
export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)
  const pathname = usePathname()
  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <div className="announcement">
        <span className="announcement-dot" /> Jastip lintas pulau untuk Waingapu dan Sumba Timur{' '}
        <span className="announcement-divider">·</span> Jadwal kapal diperbarui setiap minggu
      </div>
      <header className="site-header">
        <BrandLink priority />
        <nav className={`main-nav ${menuOpen ? 'is-open' : ''}`} aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={closeMenu}
              aria-current={pathname === item.href ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="header-actions">
          <Link className="nav-order" href="/#produk" onClick={closeMenu}>
            Lihat katalog <ArrowRight size={15} />
          </Link>
          <button
            type="button"
            className="mobile-menu-button"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </header>
    </>
  )
}
