'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState, useTransition } from 'react'
import { useStoreData } from './store-data'
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, Check, Clock3, MapPin, Menu, PackageCheck, Plus, ShieldCheck, Ship, ShoppingBag, Snowflake, Sparkles, X } from 'lucide-react'

import { loadCatalogPage } from '@/app/actions/catalog'
import { ALL_SLUG, PREVIEW_SIZE } from '@/lib/catalog-config'
import type { CatalogPage, CatalogPreview } from '@/lib/catalog'
import { formatRupiah as rupiah } from '@/lib/utils'
import { CatalogPagination } from './catalog-pagination'
import type { Product } from './store-types'

type CartLine = { product: Product; quantity: number }

export function PublicStore({ catalog }: { catalog: CatalogPreview }) {
  const { locations, notices, coupons } = useStoreData()
  const [cart, setCart] = useState<Record<string, CartLine>>({})
  const [mobileMenu, setMobileMenu] = useState(false)
  const [coupon, setCoupon] = useState('')

  // Katalog: tab aktif, mode "Selengkapnya", dan halaman yang sedang dibuka
  const [activeSlug, setActiveSlug] = useState(ALL_SLUG)
  const [expanded, setExpanded] = useState(false)
  const [pageData, setPageData] = useState<CatalogPage | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [isLoading, startTransition] = useTransition()
  const latestRequest = useRef(0)

  const tabs = [catalog.all, ...catalog.categories]
  const activeTab = tabs.find((tab) => tab.slug === activeSlug) ?? catalog.all
  const showingPage = expanded && pageData !== null
  const visibleProducts = showingPage ? pageData.products : activeTab.products
  const numberOffset = showingPage ? (pageData.page - 1) * pageData.pageSize : 0
  const canExpand = expanded || activeTab.total > PREVIEW_SIZE

  const fetchPage = (slug: string, page: number) => {
    const requestId = ++latestRequest.current
    setLoadError(false)
    startTransition(async () => {
      try {
        const result = await loadCatalogPage(slug === ALL_SLUG ? null : slug, page)
        if (requestId === latestRequest.current) setPageData(result)
      } catch {
        if (requestId === latestRequest.current) setLoadError(true)
      }
    })
  }

  const selectTab = (slug: string) => {
    latestRequest.current++ // abaikan respons yang masih berjalan
    setActiveSlug(slug)
    setExpanded(false)
    setPageData(null)
    setLoadError(false)
  }

  const toggleExpanded = () => {
    if (expanded) return selectTab(activeSlug)
    setExpanded(true)
    fetchPage(activeSlug, 1)
  }

  const changePage = (page: number) => {
    fetchPage(activeSlug, page)
    document.getElementById('produk')?.scrollIntoView({ behavior: 'smooth' })
  }

  const addToCart = (product: Product) =>
    setCart((current) => {
      const quantity = current[product.id]?.quantity ?? 0
      return { ...current, [product.id]: { product, quantity: Math.min(product.stock, quantity + 1) } }
    })

  const cartLines = Object.values(cart)
  const itemCount = cartLines.reduce((sum, line) => sum + line.quantity, 0)
  const subtotal = cartLines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)
  const selectedCoupon = coupons.find((item) => item.code.toLowerCase() === coupon.trim().toLowerCase() && item.active)
  const total = subtotal - (selectedCoupon ? Math.round(subtotal * selectedCoupon.discount / 100) : 0)
  const message = [
    'Halo Jastip Bahari, saya ingin memesan:',
    ...cartLines.map(({ product, quantity }) => `• ${product.name} (${quantity}${product.unit ? ` ${product.unit}` : ''}) — ${rupiah(product.price * quantity)}`),
    ...(selectedCoupon ? [`Kupon: ${selectedCoupon.code} (-${selectedCoupon.discount}%)`] : []),
    `Total sementara: ${rupiah(total)}`,
    'Mohon info ketersediaan dan jadwal pengantaran. Terima kasih!',
  ].join('\n')
  const orderUrl = `https://wa.me/?text=${encodeURIComponent(message)}`

  return (
    <main className="storefront">
      <div className="announcement"><span className="announcement-dot" /> Antar lintas pulau, belanja tetap mudah <span className="announcement-divider">·</span> Jadwal kapal diperbarui setiap minggu</div>
      <header className="site-header">
        <Link href="/" className="brand" aria-label="Jastip Bahari, beranda"><span className="brand-icon"><Ship size={21} strokeWidth={1.8} /></span><span className="brand-copy"><b>bahari<span>.</span></b><small>JASTIP & KEBUTUHAN HARIAN</small></span></Link>
        <nav className={`main-nav ${mobileMenu ? 'is-open' : ''}`} aria-label="Navigasi utama"><a href="#produk" onClick={() => setMobileMenu(false)}>Produk</a><a href="#cara-pesan" onClick={() => setMobileMenu(false)}>Cara pesan</a><a href="#lokasi" onClick={() => setMobileMenu(false)}>Lokasi</a><a href="#tentang" onClick={() => setMobileMenu(false)}>Tentang kami</a></nav>
        <div className="header-actions"><a className="nav-order" href="#produk">Lihat katalog <ArrowRight size={15} /></a><button className="mobile-menu-button" aria-label={mobileMenu ? 'Tutup menu' : 'Buka menu'} onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button></div>
      </header>

      <section className="hero" id="tentang">
        <Image src="/jastip-ship-bright.png" alt="Kapal pengangkut melintasi perairan Indonesia di bawah langit cerah" fill priority sizes="100vw" className="hero-image" />
        <div className="hero-shade" />
        <div className="hero-content"><div className="eyebrow eyebrow-light"><span /> DARI LAUT, SAMPAI KE MEJA ANDA</div><h1>Menghubungkan Anda<br />dengan <em>Semua Kebutuhan Anda.</em></h1><p>Jastip lintas pulau yang menghubungkan Anda dengan bahan pangan pilihan, segar, dan terjaga perjalanannya.</p><div className="hero-actions"><a href="#produk" className="button button-light">Jelajahi produk <ArrowRight size={17} /></a><a href="#cara-pesan" className="hero-text-link">Cara pemesanan <ArrowDown size={15} /></a></div></div>
        <div className="hero-foot"><span><span className="live-dot" /> MELAYANI ANTAR PULAU</span><span>01° 14&apos; S — 116° 50&apos; E</span></div>
        <div className="hero-caption">PENGIRIMAN ANTAR PULAU <span>—</span> DENGAN HATI-HATI</div>
      </section>

      {notices.length > 0 && <div className="notice-strip"><div className="notice-label"><Sparkles size={14} /> KABAR BAHARI</div><div className="notice-scroll">{notices.map((item) => <p key={item.id}><strong>{item.title}</strong> <span>{item.text}</span></p>)}</div><a href="#lokasi" aria-label="Lihat jadwal"><ArrowUpRight size={17} /></a></div>}

      <section className="benefits" aria-label="Keunggulan layanan"><div><span className="benefit-icon"><PackageCheck /></span><span><b>Pilihan terkurasi</b><small>Produk berkualitas untuk rumah</small></span></div><div><span className="benefit-icon"><Snowflake /></span><span><b>Rantai dingin terjaga</b><small>Untuk produk frozen pilihan</small></span></div><div><span className="benefit-icon"><ShieldCheck /></span><span><b>Pesan dengan tenang</b><small>Konfirmasi langsung via WhatsApp</small></span></div><div><span className="benefit-icon"><Clock3 /></span><span><b>Jadwal transparan</b><small>Informasi berangkat lebih awal</small></span></div></section>

      <section className="catalog-section" id="produk"><div className="section-heading"><div><div className="eyebrow"><span /> KATALOG PILIHAN</div><h2>Baik untuk hari ini.<br /><em>Siap untuk esok.</em></h2></div><p>Belanja kebutuhan yang Anda percaya. Kami bantu pilih, kemas, dan antarkan hingga titik tujuan.</p></div>
        <div className="catalog-toolbar"><div className="category-tabs" aria-label="Filter kategori">{tabs.map((tab) => <button className={activeTab.slug === tab.slug ? 'active' : ''} key={tab.slug} onClick={() => selectTab(tab.slug)}>{tab.name}</button>)}</div><span>{activeTab.total} produk tersedia <ArrowDown size={14} /></span></div>
        <div className="product-grid" aria-busy={isLoading} style={isLoading ? { opacity: 0.6, transition: 'opacity .2s' } : undefined}>{visibleProducts.map((product, index) => <article className="product-card" key={product.id}><div className={`product-image product-image-${index % 4}`}><Image src={product.image} alt={`${product.name}, produk pilihan Jastip Bahari`} fill sizes="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 25vw" />{product.tag && <span className="product-tag">{product.tag}</span>}<span className="product-number">{String(numberOffset + index + 1).padStart(2, '0')}</span></div><div className="product-info"><span className="product-category">{product.category}</span><h3>{product.name}</h3><p>{product.description}</p><div className="product-bottom"><div><strong>{rupiah(product.price)}</strong>{product.unit && <small> / {product.unit}</small>}</div><button className="add-button" aria-label={`Tambah ${product.name} ke pesanan`} disabled={product.stock <= 0} onClick={() => addToCart(product)}><Plus size={17} /><span>Tambah</span></button></div><div className="stock-line">{product.stock > 0 ? <>Tersedia <b>{product.stock}</b> {product.unit}</> : 'Stok sedang habis'}</div></div></article>)}</div>
        {loadError && <p role="alert" className="py-10 text-center text-sm text-muted-foreground">Produk belum bisa dimuat. Silakan coba lagi sebentar lagi.</p>}
        {!loadError && visibleProducts.length === 0 && !isLoading && <p className="py-16 text-center text-sm text-muted-foreground">Belum ada produk tersedia di kategori ini.</p>}
        {showingPage && <CatalogPagination page={pageData.page} totalPages={pageData.totalPages} disabled={isLoading} onChange={changePage} />}
        <div className="catalog-note"><span className="note-mark">i</span><p>Harga dapat berubah mengikuti ketersediaan dan jadwal kapal. Admin akan mengonfirmasi sebelum pesanan diproses.</p>{canExpand && <a href="#produk" onClick={(event) => { event.preventDefault(); toggleExpanded() }}>{expanded ? <>Lebih ringkas <ArrowUp size={14} /></> : <>Selengkapnya <ArrowRight size={14} /></>}</a>}</div>
      </section>

      <section className="journey-section" id="cara-pesan"><div className="journey-image"><Image src="/jastip-products.png" alt="Pilihan bahan pangan segar dan beku yang dikemas untuk pengiriman" fill sizes="(max-width: 800px) 100vw, 50vw"/><div className="image-stamp"><span>BAIK<br />DARI<br />SUMBER</span><Ship size={20}/></div></div><div className="journey-copy"><div className="eyebrow eyebrow-light"><span /> SEDERHANA, DARI AWAL</div><h2>Anda pilih.<br /><em>Kami yang urus.</em></h2><p className="journey-intro">Titip kebutuhan lewat WhatsApp, tanpa perlu membuat akun. Kami bantu sampai pesanan tiba di lokasi.</p><div className="steps"><div><span>01</span><section><b>Pilih kebutuhan</b><p>Tambahkan produk ke daftar pesanan.</p></section></div><div><span>02</span><section><b>Kirim lewat WhatsApp</b><p>Rincian produk tersusun otomatis untuk kami.</p></section></div><div><span>03</span><section><b>Konfirmasi & tunggu</b><p>Admin mengonfirmasi harga dan jadwal kapal.</p></section></div></div><a href="#produk" className="journey-link">Mulai belanja <ArrowRight size={16}/></a></div></section>

      <section className="locations-section" id="lokasi"><div className="location-heading"><div><div className="eyebrow"><span /> TITIK LAYANAN</div><h2>Jarak bukan<br /><em>penghalang.</em></h2></div><p>Kami mengatur titik antar dan pengambilan agar pesanan sampai dengan lebih terarah.</p></div><div className="location-cards">{locations.map((location, index) => <article key={location.id} className="location-card"><div className="location-number">0{index + 1} <span>— TITIK LAYANAN</span></div><h3>{location.name}</h3><p><MapPin size={15}/>{location.detail}</p><p><Clock3 size={15}/>{location.schedule}</p><a href={`https://maps.google.com/?q=${encodeURIComponent(location.map)}`} target="_blank" rel="noreferrer">Buka peta <ArrowUpRight size={15}/></a></article>)}</div></section>

      <section className="closing-cta"><div><div className="eyebrow eyebrow-light"><span/> ADA YANG INGIN DITITIPKAN?</div><h2>Belanja lebih dekat.<br /><em>Perjalanan lebih tenang.</em></h2></div><a className="button button-light" href="#produk">Pilih produk <ArrowRight size={17}/></a></section>
      <footer className="site-footer"><Link href="/" className="brand footer-brand"><span className="brand-icon"><Ship size={20}/></span><span className="brand-copy"><b>bahari<span>.</span></b><small>JASTIP & KEBUTUHAN HARIAN</small></span></Link><span className="footer-note">Membawa kebutuhan lebih dekat, satu perjalanan pada satu waktu.</span><div className="footer-links"><a href="#produk">Katalog</a><a href="#lokasi">Lokasi</a><Link href="/admin">Ruang admin <ArrowUpRight size={13}/></Link></div><small className="copyright">© 2025 Bahari Jastip</small></footer>

      {itemCount > 0 && <div className="order-bar"><button className="cart-count" onClick={() => setCart({})} aria-label="Kosongkan pesanan"><ShoppingBag size={19}/><span>{itemCount}</span></button><div className="order-summary"><small>{itemCount} produk dipilih</small><strong>{rupiah(total)}</strong></div><div className="coupon-box"><label htmlFor="coupon-code">KUPON</label><input id="coupon-code" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Masukkan kode"/><span>{selectedCoupon ? <Check size={14}/> : null}</span></div><a className="button button-whatsapp" href={orderUrl} target="_blank" rel="noreferrer">Pesan via WhatsApp <ArrowRight size={16}/></a></div>}
    </main>
  )
}

export { rupiah }
