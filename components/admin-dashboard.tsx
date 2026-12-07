'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowRight, ArrowUpRight, Bell, Box, Check, ChevronDown, CircleHelp, ClipboardList, FileChartColumn, Gift, LayoutDashboard, LogOut, MapPin, Menu, Package, Pencil, Plus, Search, Settings, Ship, Trash2, Upload, X } from 'lucide-react'
import { rupiah } from './public-store'
import { Coupon, Location, Notice, Product } from './store-types'
import { useStoreData } from './store-data'

type Section = 'Ringkasan' | 'Produk' | 'Lokasi' | 'Pengumuman' | 'Kupon' | 'Laporan'
type RecordData = Product | Location | Notice | Coupon

const navigation: { name: Section; icon: typeof LayoutDashboard }[] = [
  { name: 'Ringkasan', icon: LayoutDashboard }, { name: 'Produk', icon: Package }, { name: 'Lokasi', icon: MapPin },
  { name: 'Pengumuman', icon: Bell }, { name: 'Kupon', icon: Gift }, { name: 'Laporan', icon: FileChartColumn },
]

const initialForm: Record<Section, Record<string, string>> = {
  Ringkasan: {}, Produk: { name: '', category: 'Kebutuhan harian', price: '', unit: '', stock: '', description: '', image: '/jastip-products.png', tag: '' },
  Lokasi: { name: '', detail: '', schedule: '', map: '' }, Pengumuman: { title: '', text: '', date: 'INFO PENGIRIMAN' },
  Kupon: { code: '', discount: '', detail: '', active: 'true' }, Laporan: {},
}

export function AdminDashboard() {
  const [section, setSection] = useState<Section>('Ringkasan')
  const { products, setProducts, locations, setLocations, notices, setNotices, coupons, setCoupons } = useStoreData()
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState(false)
  const [editing, setEditing] = useState<RecordData | null>(null)
  const [form, setForm] = useState<Record<string, string>>({})
  const [toast, setToast] = useState('')
  const activeItems = section === 'Produk' ? products : section === 'Lokasi' ? locations : section === 'Pengumuman' ? notices : section === 'Kupon' ? coupons : []
  const filteredItems = activeItems.filter((item) => JSON.stringify(item).toLowerCase().includes(query.toLowerCase()))
  const totalStock = products.reduce((sum, item) => sum + item.stock, 0)
  const reportRows = useMemo(() => Array.from(new Set(products.map((product) => product.category))).map((category) => ({ category, items: products.filter((item) => item.category === category), stock: products.filter((item) => item.category === category).reduce((sum, item) => sum + item.stock, 0) })), [products])

  function beginCreate() { setEditing(null); setForm({ ...initialForm[section] }); setDialog(true) }
  function beginEdit(item: RecordData) {
    setEditing(item)
    const values = Object.fromEntries(Object.entries(item).map(([key, value]) => [key, String(value)]))
    setForm({ ...initialForm[section], ...values })
    setDialog(true)
  }
  function notify(text: string) { setToast(text); window.setTimeout(() => setToast(''), 2600) }
  function saveRecord(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const id = editing?.id || `${section.toLowerCase()}-${Date.now()}`
    if (section === 'Produk') {
      const record: Product = { id, name: form.name, category: form.category, price: Number(form.price), unit: form.unit, stock: Number(form.stock), description: form.description, image: form.image || '/jastip-products.png', ...(form.tag ? { tag: form.tag } : {}) }
      setProducts((current) => editing ? current.map((item) => item.id === id ? record : item) : [record, ...current])
    }
    if (section === 'Lokasi') {
      const record: Location = { id, name: form.name, detail: form.detail, schedule: form.schedule, map: form.map }
      setLocations((current) => editing ? current.map((item) => item.id === id ? record : item) : [record, ...current])
    }
    if (section === 'Pengumuman') {
      const record: Notice = { id, title: form.title, text: form.text, date: form.date }
      setNotices((current) => editing ? current.map((item) => item.id === id ? record : item) : [record, ...current])
    }
    if (section === 'Kupon') {
      const record: Coupon = { id, code: form.code.toUpperCase(), discount: Number(form.discount), detail: form.detail, active: form.active === 'true' }
      setCoupons((current) => editing ? current.map((item) => item.id === id ? record : item) : [record, ...current])
    }
    setDialog(false)
    notify(editing ? 'Perubahan berhasil diperbarui' : 'Data baru berhasil ditambahkan')
  }
  function deleteRecord(id: string) {
    if (section === 'Produk') setProducts((current) => current.filter((item) => item.id !== id))
    if (section === 'Lokasi') setLocations((current) => current.filter((item) => item.id !== id))
    if (section === 'Pengumuman') setNotices((current) => current.filter((item) => item.id !== id))
    if (section === 'Kupon') setCoupons((current) => current.filter((item) => item.id !== id))
    notify('Data telah dihapus')
  }
  const field = (name: string, label: string, placeholder = '', type = 'text') => <label className="admin-field" key={name}>{label}{type === 'textarea' ? <textarea required id={name} value={form[name] || ''} rows={3} placeholder={placeholder} onChange={(e) => setForm({ ...form, [name]: e.target.value })}/> : <input required={name !== 'tag' && name !== 'image'} id={name} type={type} value={form[name] || ''} placeholder={placeholder} onChange={(e) => setForm({ ...form, [name]: e.target.value })}/>}</label>
  const fieldsForSection = () => {
    if (section === 'Produk') return <>{field('name', 'Nama produk', 'Contoh: Telur ayam negeri')}<div className="admin-form-row"><label className="admin-field">Kategori<select value={form.category || ''} onChange={(e) => setForm({ ...form, category: e.target.value })}><option>Kebutuhan harian</option><option>Frozen food</option><option>Hasil laut</option><option>Lainnya</option></select></label>{field('unit', 'Satuan', '500 gram')}</div><div className="admin-form-row">{field('price', 'Harga (Rp)', '50000', 'number')}{field('stock', 'Jumlah stok', '10', 'number')}</div>{field('description', 'Deskripsi', 'Jelaskan kualitas produk', 'textarea')}{field('tag', 'Label (opsional)', 'Contoh: Pilihan hari ini')}<label className="admin-field">Foto produk<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) setForm({ ...form, image: URL.createObjectURL(file) }) }}/><small className="upload-hint"><Upload size={14}/> Unggah gambar dari perangkat</small></label></>
    if (section === 'Lokasi') return <>{field('name', 'Nama titik layanan', 'Contoh: Titik Antar Kota')}{field('detail', 'Alamat / keterangan', 'Area pusat kota')}{field('schedule', 'Jam operasional', 'Senin–Sabtu, 08.00–17.00')}{field('map', 'Kata kunci lokasi untuk peta', 'Nama kota atau pelabuhan')}</>
    if (section === 'Pengumuman') return <>{field('title', 'Judul informasi', 'Jadwal kapal minggu ini')}{field('text', 'Isi pengumuman', 'Informasi yang akan dilihat pelanggan', 'textarea')}{field('date', 'Label', 'INFO PENGIRIMAN')}</>
    if (section === 'Kupon') return <>{field('code', 'Kode kupon', 'HEMAT10')}<div className="admin-form-row">{field('discount', 'Diskon (%)', '10', 'number')}<label className="admin-field">Status<select value={form.active} onChange={(e) => setForm({ ...form, active: e.target.value })}><option value="true">Aktif</option><option value="false">Nonaktif</option></select></label></div>{field('detail', 'Keterangan kupon', 'Diskon 10% untuk pesanan pertama')}</>
    return null
  }

  return <main className="admin-shell"><aside className="admin-sidebar"><Link href="/" className="brand admin-brand"><span className="brand-icon"><Ship size={20}/></span><span className="brand-copy"><b>Jastip Waingapu<span>.</span></b><small>KEBUTUHAN HARIAN LINTAS PULAU</small></span></Link><div className="sidebar-label">RUANG KERJA</div><nav className="admin-nav" aria-label="Menu admin">{navigation.map(({ name, icon: Icon }) => <button key={name} className={section === name ? 'selected' : ''} onClick={() => { setSection(name); setQuery('') }}><Icon size={17}/>{name}{name === 'Produk' && <span className="nav-count">{products.length}</span>}</button>)}</nav><div className="sidebar-bottom"><div className="admin-profile"><span className="profile-avatar">W</span><span><b>Admin Waingapu</b><small>Pengelola toko</small></span><button aria-label="Pengaturan"><Settings size={16}/></button></div><Link href="/" className="back-to-store"><ArrowUpRight size={15}/> Lihat halaman publik</Link><div className="sidebar-disclaimer"><CircleHelp size={15}/><p>Prototipe admin. Perubahan hanya berlaku sementara di browser ini.</p></div></div></aside>
    <section className="admin-main"><header className="admin-topbar"><div className="breadcrumb">Ruang kerja <span>/</span> <b>{section}</b></div><div className="topbar-actions"><span className="store-status"><i/> Toko aktif</span><button className="admin-icon-button" aria-label="Bantuan"><CircleHelp size={18}/></button><span className="profile-avatar small-avatar">B</span></div></header>
      <div className="admin-content"><div className="admin-title-row"><div><div className="eyebrow"><span/> JASTIP WAINGAPU <span className="eyebrow-divider">/</span> {section.toUpperCase()}</div><h1>{section === 'Ringkasan' ? 'Selamat pagi, Admin.' : section === 'Laporan' ? 'Laporan inventaris.' : `Kelola ${section.toLowerCase()}.`}</h1><p>{section === 'Ringkasan' ? 'Ini yang sedang terjadi di toko Anda hari ini.' : section === 'Laporan' ? 'Ringkasan jumlah stok berdasarkan kategori dan produk.' : `Atur informasi ${section.toLowerCase()} yang tampil di halaman publik.`}</p></div>{section !== 'Ringkasan' && section !== 'Laporan' && <button className="admin-primary-button" onClick={beginCreate}><Plus size={16}/> Tambah {section === 'Pengumuman' ? 'informasi' : section === 'Kupon' ? 'kupon' : section === 'Produk' ? 'produk' : 'lokasi'}</button>}</div>
        {section === 'Ringkasan' && <><div className="admin-stat-grid"><article><span className="stat-caption">PRODUK TERDAFTAR <Package size={17}/></span><strong>{products.length.toString().padStart(2, '0')}</strong><small><span className="stat-positive"><ArrowUpRight size={13}/> aktif</span> di katalog publik</small></article><article><span className="stat-caption">TOTAL STOK <Box size={17}/></span><strong>{totalStock}<small> unit</small></strong><small>Jumlah seluruh produk tersedia</small></article><article><span className="stat-caption">TITIK LAYANAN <MapPin size={17}/></span><strong>{locations.length.toString().padStart(2, '0')}</strong><small>Lokasi antar & pengambilan</small></article><article><span className="stat-caption">KUPON AKTIF <Gift size={17}/></span><strong>{coupons.filter((coupon) => coupon.active).length.toString().padStart(2, '0')}</strong><small>Siap digunakan pelanggan</small></article></div><div className="dashboard-grid"><section className="admin-panel inventory-panel"><div className="panel-heading"><div><h2>Ringkasan persediaan</h2><p>Jumlah stok per kategori produk</p></div><button onClick={() => setSection('Laporan')}>Lihat laporan <ArrowRight size={14}/></button></div><div className="inventory-chart">{reportRows.map((row, index) => <div className="chart-row" key={row.category}><span className={`chart-index chart-index-${index}`}>0{index + 1}</span><div className="chart-body"><div><b>{row.category}</b><span>{row.stock} unit <i>·</i> {row.items.length} produk</span></div><div className="chart-track"><span style={{ width: `${Math.max(6, row.stock / Math.max(1, totalStock) * 100)}%` }}/></div></div></div>)}</div><div className="panel-footer-note"><span>DATA INVENTARIS</span><span>Terakhir diperbarui barusan</span></div></section><section className="admin-panel quick-panel"><div className="panel-heading"><div><h2>Akses cepat</h2><p>Yang sering Anda kelola</p></div></div><div className="quick-links">{navigation.slice(1, 5).map(({ name, icon: Icon }) => <button key={name} onClick={() => setSection(name)}><span><Icon size={17}/></span><div><b>{name}</b><small>{name === 'Produk' ? `${products.length} item katalog` : name === 'Lokasi' ? `${locations.length} titik layanan` : name === 'Kupon' ? `${coupons.length} kode kupon` : `${notices.length} informasi`}</small></div><ArrowRight size={15}/></button>)}</div></section></div><div className="admin-tip"><span className="tip-icon"><Ship size={18}/></span><div><b>Semua siap untuk keberangkatan berikutnya?</b><p>Periksa jadwal, stok, dan informasi publik sebelum kapal berangkat.</p></div><button onClick={() => setSection('Produk')}>Periksa produk <ArrowRight size={15}/></button></div></>}
        {section === 'Laporan' && <><div className="report-summary"><div><small>JUMLAH JENIS PRODUK</small><b>{products.length}</b></div><div><small>JUMLAH STOK KESELURUHAN</small><b>{totalStock} <span>unit</span></b></div><div><small>KATEGORI PRODUK</small><b>{reportRows.length}</b></div></div><section className="admin-panel report-panel"><div className="panel-heading"><div><h2>Rekapitulasi stok produk</h2><p>Jumlah per nama produk dan pengelompokan kategori</p></div><button onClick={() => window.print()}><FileChartColumn size={15}/> Cetak laporan</button></div>{reportRows.map((row) => <div className="report-category" key={row.category}><div className="report-category-head"><b>{row.category}</b><span>{row.stock} unit total</span></div><div className="report-table"><div className="report-table-header"><span>NAMA PRODUK</span><span>HARGA</span><span>JUMLAH STOK</span><span>STATUS</span></div>{row.items.map((item) => <div className="report-table-row" key={item.id}><span><i className="table-product-dot"/>{item.name}</span><span>{rupiah(item.price)} / {item.unit}</span><span>{item.stock} {item.unit}</span><span className={`stock-badge ${item.stock < 10 ? 'low' : ''}`}>{item.stock < 10 ? 'Stok terbatas' : 'Tersedia'}</span></div>)}</div></div>)}</section><div className="report-note">Catatan: laporan menghitung jumlah stok yang dikelola pada katalog. Rekap pesanan belum tersedia karena pemesanan dikonfirmasi langsung melalui WhatsApp.</div></>}
        {section !== 'Ringkasan' && section !== 'Laporan' && <section className="admin-panel table-panel"><div className="table-controls"><div className="panel-heading"><div><h2>Daftar {section.toLowerCase()}</h2><p>{filteredItems.length} data tercatat</p></div></div><label className="search-field"><Search size={16}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Cari data..." aria-label="Cari data"/></label></div><div className="admin-data-table"><div className="data-table-header">{section === 'Produk' ? <><span>PRODUK</span><span>KATEGORI</span><span>HARGA</span><span>JUMLAH</span><span>STATUS</span></> : section === 'Lokasi' ? <><span>LOKASI</span><span>DETAIL</span><span>JADWAL</span><span>PETA</span><span>AKSI</span></> : section === 'Pengumuman' ? <><span>INFORMASI</span><span>ISI PENGUMUMAN</span><span>LABEL</span><span>AKSI</span></> : <><span>KODE KUPON</span><span>DISKON</span><span>KETERANGAN</span><span>STATUS</span><span>AKSI</span></>}</div>{filteredItems.map((item) => <div className={`data-table-row ${section === 'Pengumuman' || section === 'Lokasi' ? 'row-four' : ''}`} key={item.id}>{section === 'Produk' && 'stock' in item && <><span className="table-product"><span className="table-product-icon"><Package size={16}/></span><b>{item.name}<small>{item.unit}</small></b></span><span>{item.category}</span><span>{rupiah(item.price)}</span><span>{item.stock}</span><span><i className={`status-dot ${item.stock < 10 ? 'limited' : ''}`}/>{item.stock < 10 ? 'Menipis' : 'Tersedia'}</span></>}{section === 'Lokasi' && 'schedule' in item && <><span className="table-product"><span className="table-product-icon"><MapPin size={16}/></span><b>{item.name}<small>{item.detail}</small></b></span><span>{item.detail}</span><span>{item.schedule}</span><a href={`https://maps.google.com/?q=${encodeURIComponent(item.map)}`} target="_blank" rel="noreferrer">Lihat peta <ArrowUpRight size={13}/></a></>}{section === 'Pengumuman' && 'title' in item && <><span className="table-product"><span className="table-product-icon"><Bell size={16}/></span><b>{item.title}</b></span><span className="announcement-text">{item.text}</span><span>{item.date}</span></>}{section === 'Kupon' && 'code' in item && <><span><b className="coupon-code">{item.code}</b></span><span>{item.discount}%</span><span>{item.detail}</span><span><i className={`status-dot ${item.active ? '' : 'limited'}`}/>{item.active ? 'Aktif' : 'Nonaktif'}</span></>}{<span className="row-actions"><button aria-label={`Edit ${'name' in item ? item.name : 'title' in item ? item.title : 'code' in item ? item.code : 'data'}`} onClick={() => beginEdit(item)}><Pencil size={15}/></button><button aria-label="Hapus data" onClick={() => deleteRecord(item.id)}><Trash2 size={15}/></button></span>}</div>)}{filteredItems.length === 0 && <div className="table-empty">Belum ada data untuk ditampilkan.</div>}</div><div className="table-bottom"><span>Menampilkan {filteredItems.length} dari {activeItems.length} data</span><span>Semua perubahan bersifat sementara <ChevronDown size={14}/></span></div></section>}
      </div></section>
    {dialog && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDialog(false) }}><form className="admin-modal" onSubmit={saveRecord}><div className="modal-header"><div><div className="eyebrow"><span/> FORMULIR {section.toUpperCase()}</div><h2>{editing ? 'Perbarui data' : `Tambah ${section.toLowerCase()}`}</h2></div><button type="button" onClick={() => setDialog(false)} aria-label="Tutup"><X size={19}/></button></div><div className="modal-fields">{fieldsForSection()}</div><div className="modal-footer"><button className="admin-cancel-button" type="button" onClick={() => setDialog(false)}>Batal</button><button className="admin-primary-button" type="submit"><Check size={16}/> {editing ? 'Simpan perubahan' : 'Simpan data'}</button></div></form></div>}
    {toast && <div className="admin-toast"><Check size={16}/>{toast}</div>}
  </main>
}
