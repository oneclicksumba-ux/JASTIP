-- =====================================================================
-- Jastip Waingapu — konten situs yang bisa diubah dari Supabase
-- Jalankan SELURUH isi file ini di: Supabase → SQL Editor → New query → Run
-- Aman dijalankan berulang kali (tidak menimpa data yang sudah kamu ubah).
--
-- Tabel:
--   1. site_settings   kontak, alamat, jam layanan, media sosial, Google Maps (1 baris)
--   2. announcements   pengumuman "Kabar Waingapu" di beranda
--   3. service_points  kartu "Titik Layanan" di beranda
--   4. jastip_rates    daftar biaya di halaman /jastip
--
-- Syarat: fungsi public.is_admin() sudah ada (dipakai oleh policy products/categories).
-- =====================================================================

-- ---------------------------------------------------------------------
-- Fungsi bantu: mengisi updated_at otomatis saat baris diubah
-- ---------------------------------------------------------------------
create or replace function public.site_content_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- 1. site_settings  (selalu hanya 1 baris)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id               boolean primary key default true check (id),
  whatsapp_number  text not null default '+62 821-4449-2032',
  email            text,
  address          text,
  service_hours    text,
  service_area     text not null default 'Waingapu, Sumba Timur',
  instagram_url    text,
  facebook_url     text,
  tiktok_url       text,
  maps_embed_url   text check (
                     maps_embed_url is null
                     or maps_embed_url like 'https://www.google.com/maps/embed%'
                   ),
  maps_url         text check (
                     maps_url is null
                     or maps_url like 'https://%'
                   ),
  updated_at       timestamptz not null default now()
);

comment on table  public.site_settings is 'Pengaturan situs publik. Selalu satu baris.';
comment on column public.site_settings.whatsapp_number is 'Boleh ditulis dengan spasi/tanda hubung, mis. +62 821-4449-2032';
comment on column public.site_settings.maps_embed_url  is 'Isi atribut src dari kode iframe Google Maps (Share → Embed a map). Harus diawali https://www.google.com/maps/embed';
comment on column public.site_settings.maps_url        is 'Tautan "Buka di Google Maps" (opsional). Jika kosong, dibuat otomatis dari nama bisnis.';

insert into public.site_settings (id, maps_embed_url)
values (
  true,
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3933.293453427707!2d120.25901388114114!3d-9.655947865763702!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2c4c9b0045e72547%3A0xa89690c07399b040!2sJastip%20Waingapu!5e0!3m2!1sid!2sid!4v1796695940411!5m2!1sid!2sid'
)
on conflict (id) do nothing;

drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch
  before update on public.site_settings
  for each row execute function public.site_content_touch_updated_at();

-- ---------------------------------------------------------------------
-- 2. announcements
-- ---------------------------------------------------------------------
create table if not exists public.announcements (
  id          uuid primary key default gen_random_uuid(),
  title       text not null check (char_length(title) between 1 and 120),
  body        text not null check (char_length(body)  between 1 and 400),
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  starts_at   timestamptz not null default now(),
  ends_at     timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_at is null or ends_at > starts_at)
);

comment on column public.announcements.starts_at is 'Mulai tampil. Isi masa depan untuk menjadwalkan.';
comment on column public.announcements.ends_at   is 'Berhenti tampil otomatis. Kosongkan jika tanpa batas.';

create index if not exists announcements_public_idx
  on public.announcements (is_active, sort_order, starts_at desc);

drop trigger if exists announcements_touch on public.announcements;
create trigger announcements_touch
  before update on public.announcements
  for each row execute function public.site_content_touch_updated_at();

insert into public.announcements (title, body, sort_order)
select 'Pesan lewat WhatsApp',
       'Kirim daftar titipan ke WhatsApp Jastip Waingapu. Admin akan mengonfirmasi harga dan jadwal kapal.',
       0
where not exists (select 1 from public.announcements);

-- ---------------------------------------------------------------------
-- 3. service_points  (kartu "Titik Layanan")
-- ---------------------------------------------------------------------
create table if not exists public.service_points (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (char_length(name)   between 1 and 80),
  detail      text not null check (char_length(detail) between 1 and 160),
  schedule    text check (schedule is null or char_length(schedule) <= 120),
  map_query   text check (map_query is null or char_length(map_query) <= 160),
  is_active   boolean not null default true,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on column public.service_points.map_query is 'Kata pencarian untuk tombol "Buka peta", mis. Pelabuhan Waingapu, Sumba Timur';

create index if not exists service_points_public_idx
  on public.service_points (is_active, sort_order);

drop trigger if exists service_points_touch on public.service_points;
create trigger service_points_touch
  before update on public.service_points
  for each row execute function public.site_content_touch_updated_at();

insert into public.service_points (name, detail, schedule, map_query, sort_order)
select v.name, v.detail, v.schedule, v.map_query, v.sort_order
from (values
  ('Titik Antar Kota',  'Pelabuhan & area pusat kota',          'Senin – Sabtu, 08.00–17.00',   'Pelabuhan Waingapu, Sumba Timur', 0),
  ('Titik Ambil Utara', 'Hubungi kami untuk alamat lengkap',    'Setiap hari, berdasarkan janji', 'Waingapu, Sumba Timur',          1)
) as v(name, detail, schedule, map_query, sort_order)
where not exists (select 1 from public.service_points);

-- ---------------------------------------------------------------------
-- 4. jastip_rates  (biaya di halaman /jastip)
-- ---------------------------------------------------------------------
create table if not exists public.jastip_rates (
  id           uuid primary key default gen_random_uuid(),
  title        text not null check (char_length(title) between 1 and 80),
  description  text check (description is null or char_length(description) <= 240),
  price        numeric(12,2) check (price is null or price >= 0),
  unit         text check (unit is null or char_length(unit) <= 40),
  is_active    boolean not null default true,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

comment on column public.jastip_rates.price is 'Kosongkan jika harga disampaikan lewat WhatsApp (akan tampil "Hubungi kami").';
comment on column public.jastip_rates.unit  is 'Satuan, mis. kg, koli, box. Tampil sebagai "Rp 15.000 / kg".';

create index if not exists jastip_rates_public_idx
  on public.jastip_rates (is_active, sort_order);

drop trigger if exists jastip_rates_touch on public.jastip_rates;
create trigger jastip_rates_touch
  before update on public.jastip_rates
  for each row execute function public.site_content_touch_updated_at();

-- Tidak ada data awal untuk biaya (agar tidak ada angka karangan).
-- Contoh cara menambah (hapus tanda -- lalu ganti angkanya):
-- insert into public.jastip_rates (title, description, price, unit, sort_order) values
--   ('Barang umum',  'Kebutuhan harian dan bahan kering', 15000, 'kg', 0),
--   ('Frozen food',  'Dikemas dan dikirim dengan rantai dingin', 20000, 'kg', 1);

-- ---------------------------------------------------------------------
-- Keamanan (RLS): publik hanya boleh MEMBACA konten yang aktif,
-- hanya admin yang boleh mengubah.
-- ---------------------------------------------------------------------
alter table public.site_settings  enable row level security;
alter table public.announcements  enable row level security;
alter table public.service_points enable row level security;
alter table public.jastip_rates   enable row level security;

-- site_settings
drop policy if exists site_settings_public_read on public.site_settings;
create policy site_settings_public_read on public.site_settings
  for select to public using (true);

drop policy if exists site_settings_admin_all on public.site_settings;
create policy site_settings_admin_all on public.site_settings
  for all to authenticated using (is_admin()) with check (is_admin());

-- announcements
drop policy if exists announcements_public_read on public.announcements;
create policy announcements_public_read on public.announcements
  for select to public
  using (is_active and starts_at <= now() and (ends_at is null or ends_at > now()));

drop policy if exists announcements_admin_all on public.announcements;
create policy announcements_admin_all on public.announcements
  for all to authenticated using (is_admin()) with check (is_admin());

-- service_points
drop policy if exists service_points_public_read on public.service_points;
create policy service_points_public_read on public.service_points
  for select to public using (is_active);

drop policy if exists service_points_admin_all on public.service_points;
create policy service_points_admin_all on public.service_points
  for all to authenticated using (is_admin()) with check (is_admin());

-- jastip_rates
drop policy if exists jastip_rates_public_read on public.jastip_rates;
create policy jastip_rates_public_read on public.jastip_rates
  for select to public using (is_active);

drop policy if exists jastip_rates_admin_all on public.jastip_rates;
create policy jastip_rates_admin_all on public.jastip_rates
  for all to authenticated using (is_admin()) with check (is_admin());

-- ---------------------------------------------------------------------
-- Pengecekan cepat setelah dijalankan (opsional):
--   select * from public.site_settings;
--   select title, is_active from public.announcements;
--   select name from public.service_points;
-- ---------------------------------------------------------------------
