import type { SupabaseClient } from '@supabase/supabase-js'
import type { Product } from '@/components/store-types'
import { createPublicClient } from '@/lib/supabase/public'
import {
  ALL_SLUG,
  FALLBACK_IMAGE,
  PAGE_SIZE,
  PREVIEW_SIZE,
  UNCATEGORIZED_LABEL,
} from '@/lib/catalog-config'

/* ------------------------------------------------------------------ */
/* Tipe                                                                */
/* ------------------------------------------------------------------ */

/** Satu tab katalog beserta ringkasan produknya (maks. PREVIEW_SIZE). */
export type CatalogTab = {
  slug: string
  name: string
  /** Total produk aktif pada tab ini, bukan hanya yang tampil. */
  total: number
  products: Product[]
}

export type CatalogPreview = {
  all: CatalogTab
  categories: CatalogTab[]
}

export type CatalogPage = {
  products: Product[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}

type CategoryRow = { id: string; name: string; slug: string }

type ProductRow = {
  id: string
  category_id: string | null
  name: string
  description: string | null
  price: number | string
  stock: number
  unit: string | null
  badge: string | null
  image_url: string | null
}

type ProductQuery = {
  categoryId?: string
  from: number
  to: number
}

/* ------------------------------------------------------------------ */
/* Query                                                               */
/* ------------------------------------------------------------------ */

const PRODUCT_COLUMNS =
  'id, category_id, name, description, price, stock, unit, badge, image_url'

async function fetchCategories(supabase: SupabaseClient): Promise<CategoryRow[]> {
  const { data, error } = await supabase
    .from('categories')
    .select('id, name, slug')
    .eq('is_active', true)
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })

  if (error) {
    console.error('[catalog] gagal memuat kategori:', error.message)
    return []
  }
  return data ?? []
}

async function fetchProducts(
  supabase: SupabaseClient,
  categoryNames: Map<string, string>,
  { categoryId, from, to }: ProductQuery,
) {
  let query = supabase
    .from('products')
    .select(PRODUCT_COLUMNS, { count: 'exact' })
    .eq('is_active', true)
    .is('deleted_at', null)
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .order('id', { ascending: true }) // tie-breaker agar pagination stabil
    .range(from, to)

  if (categoryId) query = query.eq('category_id', categoryId)

  const { data, count, error } = await query

  if (error) {
    console.error('[catalog] gagal memuat produk:', error.message)
    return { products: [] as Product[], total: 0, errorCode: error.code }
  }

  return {
    products: ((data ?? []) as ProductRow[]).map((row) => toProduct(row, categoryNames)),
    total: count ?? 0,
    errorCode: undefined,
  }
}

/* ------------------------------------------------------------------ */
/* Mapper: baris database -> tipe Product yang dipakai UI              */
/* ------------------------------------------------------------------ */

function toProduct(row: ProductRow, categoryNames: Map<string, string>): Product {
  return {
    id: row.id,
    name: row.name,
    category: (row.category_id && categoryNames.get(row.category_id)) || UNCATEGORIZED_LABEL,
    price: Number(row.price),
    unit: row.unit ?? '',
    stock: row.stock,
    description: row.description ?? '',
    image: row.image_url ?? FALLBACK_IMAGE,
    tag: row.badge ?? undefined,
  }
}

/* ------------------------------------------------------------------ */
/* API untuk halaman                                                   */
/* ------------------------------------------------------------------ */

/**
 * Data beranda: tab "Semua produk" + satu tab per kategori aktif,
 * masing-masing berisi maksimal PREVIEW_SIZE produk.
 * Kategori tanpa produk aktif tidak ditampilkan.
 */
export async function getCatalogPreview(): Promise<CatalogPreview> {
  const supabase = createPublicClient()
  const categories = await fetchCategories(supabase)
  const categoryNames = new Map(categories.map((c) => [c.id, c.name]))
  const range = { from: 0, to: PREVIEW_SIZE - 1 }

  const [all, ...perCategory] = await Promise.all([
    fetchProducts(supabase, categoryNames, range),
    ...categories.map((c) => fetchProducts(supabase, categoryNames, { ...range, categoryId: c.id })),
  ])

  return {
    all: { slug: ALL_SLUG, name: 'Semua produk', total: all.total, products: all.products },
    categories: categories
      .map((c, i) => ({
        slug: c.slug,
        name: c.name,
        total: perCategory[i].total,
        products: perCategory[i].products,
      }))
      .filter((tab) => tab.total > 0),
  }
}

/**
 * Satu halaman katalog (PAGE_SIZE produk) untuk mode "Selengkapnya".
 * `categorySlug` null berarti semua produk.
 */
export async function getCatalogPage(
  categorySlug: string | null,
  page: number,
): Promise<CatalogPage> {
  const supabase = createPublicClient()
  const categories = await fetchCategories(supabase)
  const categoryNames = new Map(categories.map((c) => [c.id, c.name]))

  const category = categorySlug ? categories.find((c) => c.slug === categorySlug) : undefined
  if (categorySlug && !category) return emptyPage()

  const safePage = Math.max(1, Math.trunc(page) || 1)
  const from = (safePage - 1) * PAGE_SIZE

  const result = await fetchProducts(supabase, categoryNames, {
    categoryId: category?.id,
    from,
    to: from + PAGE_SIZE - 1,
  })

  // Halaman di luar jangkauan (mis. data berkurang): kembali ke halaman 1.
  if (result.errorCode === 'PGRST103' && safePage > 1) {
    return getCatalogPage(categorySlug, 1)
  }

  return {
    products: result.products,
    total: result.total,
    page: safePage,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil(result.total / PAGE_SIZE)),
  }
}

function emptyPage(): CatalogPage {
  return { products: [], total: 0, page: 1, pageSize: PAGE_SIZE, totalPages: 1 }
}
