'use server'

import { getCatalogPage, type CatalogPage } from '@/lib/catalog'

const SLUG_PATTERN = /^[a-z0-9_-]{1,80}$/i
const MAX_PAGE = 1000

/**
 * Server action untuk mode "Selengkapnya".
 * Input datang dari browser, jadi divalidasi sebelum dipakai.
 */
export async function loadCatalogPage(
  category: string | null,
  page: number,
): Promise<CatalogPage> {
  const safeCategory = typeof category === 'string' && SLUG_PATTERN.test(category) ? category : null
  const safePage = Number.isFinite(page) ? Math.min(Math.max(1, Math.trunc(page)), MAX_PAGE) : 1

  return getCatalogPage(safeCategory, safePage)
}
