import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { SiteFooter } from '@/components/site-footer'
import { SiteHeader } from '@/components/site-header'
import { telUrl, whatsappUrl } from '@/lib/contact'
import { SITE } from '@/lib/site'
import { getSiteContent, type JastipRate } from '@/lib/site-content'
import { formatRupiah } from '@/lib/utils'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Jastip Sumba Timur: Cara Pesan dan Biaya',
  description:
    'Layanan Jastip Waingapu untuk Waingapu dan Sumba Timur: cara menitip barang, rincian biaya, dan kontak WhatsApp. Pesanan dikonfirmasi admin sebelum diproses.',
  alternates: { canonical: '/jastip' },
}

const STEPS = [
  {
    title: 'Pilih atau kirim daftar',
    text: 'Pilih produk dari katalog, atau kirim daftar titipan Anda langsung lewat WhatsApp.',
  },
  {
    title: 'Konfirmasi dari admin',
    text: 'Admin memeriksa ketersediaan barang, lalu menyampaikan harga dan jadwal kapal.',
  },
  {
    title: 'Pesanan diproses',
    text: 'Setelah Anda setuju, barang disiapkan dan dikemas dengan hati-hati untuk perjalanan.',
  },
  {
    title: 'Diantar atau diambil',
    text: 'Pesanan diantar atau diambil di titik layanan sesuai kesepakatan.',
  },
] as const

const FAQS = [
  {
    q: 'Bagaimana cara menitip barang di Jastip Waingapu?',
    a: 'Pilih produk dari katalog atau kirim daftar titipan Anda ke WhatsApp. Admin akan mengonfirmasi ketersediaan, harga, dan jadwal kapal sebelum pesanan diproses.',
  },
  {
    q: 'Apakah Jastip Waingapu melayani Sumba Timur?',
    a: 'Kami melayani Waingapu dan Sumba Timur. Titik antar dan pengambilan ada di bagian Titik Layanan. Hubungi kami lewat WhatsApp untuk memastikan lokasi Anda terjangkau.',
  },
  {
    q: 'Berapa biaya jastip?',
    a: 'Rincian biaya tertera di bagian Biaya di halaman ini. Harga dapat berubah mengikuti ketersediaan dan jadwal kapal, dan admin akan mengonfirmasi sebelum pesanan diproses.',
  },
  {
    q: 'Kapan jadwal kapal?',
    a: 'Jadwal kapal diperbarui setiap minggu. Kabar terbaru ditampilkan di bagian Kabar Waingapu pada beranda.',
  },
] as const

function formatRate(rate: JastipRate): string {
  if (rate.price === null) return 'Hubungi kami'
  return `${formatRupiah(rate.price)}${rate.unit ? ` / ${rate.unit}` : ''}`
}

export default async function JastipPage() {
  const { settings, rates } = await getSiteContent()
  const chatUrl = whatsappUrl(
    settings.whatsappNumber,
    `Halo ${SITE.name}, saya ingin bertanya tentang layanan jastip.`,
  )

  return (
    <main className="storefront">
      <SiteHeader />

      {/* Pembuka */}
      <section className="catalog-section jp-section">
        <div className="jp-head">
          <div>
            <div className="eyebrow">
              <span /> LAYANAN JASTIP
            </div>
            <h1 className="jp-title">
              Jastip Waingapu
              <br />
              <em>untuk kebutuhan Sumba Timur.</em>
            </h1>
          </div>
          <div className="jp-lead">
            <p>
              Titip kebutuhan harian dan bahan pangan lintas pulau. Kami bantu pilih, kemas, dan
              antarkan hingga titik tujuan di Waingapu dan Sumba Timur.
            </p>
            <div className="jp-actions">
              <a className="wg-btn wg-btn--solid" href={chatUrl} target="_blank" rel="noopener noreferrer">
                Chat WhatsApp <ArrowUpRight size={16} />
              </a>
              <Link className="wg-btn" href="/#produk">
                Lihat katalog <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Mekanisme */}
      <section className="catalog-section jp-section" aria-labelledby="jp-cara">
        <div className="jp-label">
          <div className="eyebrow">
            <span /> MEKANISME
          </div>
          <h2 id="jp-cara" className="jp-h2">
            Cara menitip di <em>Jastip Waingapu.</em>
          </h2>
        </div>
        <ol className="jp-steps">
          {STEPS.map((step, index) => (
            <li key={step.title} className="jp-card">
              <span className="wg-kicker">{String(index + 1).padStart(2, '0')} — LANGKAH</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Biaya */}
      <section className="catalog-section jp-section" aria-labelledby="jp-biaya">
        <div className="jp-label">
          <div className="eyebrow">
            <span /> BIAYA
          </div>
          <h2 id="jp-biaya" className="jp-h2">
            Biaya yang <em>transparan.</em>
          </h2>
        </div>

        {rates.length > 0 ? (
          <ul className="jp-rates">
            {rates.map((rate) => (
              <li key={rate.id}>
                <div>
                  <h3>{rate.title}</h3>
                  {rate.description && <p>{rate.description}</p>}
                </div>
                <strong>{formatRate(rate)}</strong>
              </li>
            ))}
          </ul>
        ) : (
          <div className="jp-card jp-rates-empty">
            <h3>Rincian biaya sesuai barang titipan</h3>
            <p>
              Biaya mengikuti jenis barang, berat atau ukuran, dan jadwal kapal. Kirim daftar
              titipan Anda lewat WhatsApp untuk mengetahui rinciannya.
            </p>
            <a className="wg-btn wg-btn--solid" href={chatUrl} target="_blank" rel="noopener noreferrer">
              Tanya biaya <ArrowUpRight size={16} />
            </a>
          </div>
        )}

        <p className="jp-note">
          Harga dapat berubah mengikuti ketersediaan dan jadwal kapal. Admin akan mengonfirmasi
          sebelum pesanan diproses.
        </p>
      </section>

      {/* FAQ */}
      <section className="catalog-section jp-section" aria-labelledby="jp-faq">
        <div className="jp-label">
          <div className="eyebrow">
            <span /> PERTANYAAN UMUM
          </div>
          <h2 id="jp-faq" className="jp-h2">
            Yang sering <em>ditanyakan.</em>
          </h2>
        </div>
        <div className="jp-faq">
          {FAQS.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Kontak */}
      <section className="catalog-section jp-section" aria-labelledby="jp-kontak">
        <div className="jp-contact">
          <div>
            <span className="wg-kicker">HUBUNGI KAMI</span>
            <h2 id="jp-kontak">Ada yang ingin dititipkan?</h2>
            <p>
              WhatsApp{' '}
              <a href={telUrl(settings.whatsappNumber)}>{settings.whatsappNumber}</a>
              {settings.serviceHours ? ` · ${settings.serviceHours}` : ''}
            </p>
          </div>
          <a className="wg-btn wg-btn--solid" href={chatUrl} target="_blank" rel="noopener noreferrer">
            Chat WhatsApp <ArrowUpRight size={16} />
          </a>
        </div>
      </section>

      <SiteFooter settings={settings} />
    </main>
  )
}
