import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { BrandLink } from './brand-logo'
import { isHttpsUrl, telUrl, whatsappUrl } from '@/lib/contact'
import { SITE } from '@/lib/site'
import type { SiteSettings } from '@/lib/site-content'

const EXPLORE_LINKS = [
  { href: '/#produk', label: 'Produk' },
  { href: '/jastip', label: 'Jastip' },
  { href: '/#cara-pesan', label: 'Cara pesan' },
  { href: '/#lokasi', label: 'Titik layanan' },
] as const

/** Footer bersama. Kontak dan media sosial diambil dari tabel site_settings. */
export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const socials = [
    { label: 'Instagram', url: settings.instagramUrl },
    { label: 'Facebook', url: settings.facebookUrl },
    { label: 'TikTok', url: settings.tiktokUrl },
  ].filter((item): item is { label: string; url: string } => isHttpsUrl(item.url))

  const whatsapp = whatsappUrl(settings.whatsappNumber, `Halo ${SITE.name}, saya ingin bertanya.`)

  return (
    <footer className="sf">
      <div className="sf-card">
        <div className="sf-top">
          <div className="sf-brand">
            <BrandLink />
            <p>Jastip dan kebutuhan harian lintas pulau untuk Waingapu dan Sumba Timur.</p>
          </div>

          <div className="sf-cols">
            <nav className="sf-col" aria-label="Jelajahi">
              <h2>Jelajahi</h2>
              <ul>
                {EXPLORE_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href}>{item.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="sf-col">
              <h2>Hubungi</h2>
              <ul>
                <li>
                  <a href={telUrl(settings.whatsappNumber)}>{settings.whatsappNumber}</a>
                </li>
                {settings.email && (
                  <li>
                    <a href={`mailto:${settings.email}`}>{settings.email}</a>
                  </li>
                )}
                {settings.address && <li className="sf-text">{settings.address}</li>}
                {settings.serviceHours && <li className="sf-text">{settings.serviceHours}</li>}
              </ul>
            </div>

            {socials.length > 0 && (
              <nav className="sf-col" aria-label="Media sosial">
                <h2>Media sosial</h2>
                <ul>
                  {socials.map((item) => (
                    <li key={item.label}>
                      <a href={item.url} target="_blank" rel="noopener noreferrer">
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>

          <a className="wg-btn sf-cta" href={whatsapp} target="_blank" rel="noopener noreferrer">
            Hubungi kami <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="sf-bottom">
          <span>© Waingapu 2026</span>
          <span>Crafted by Oneclick Sumba Studio</span>
        </div>
      </div>
    </footer>
  )
}
