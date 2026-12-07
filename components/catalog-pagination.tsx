'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

type CatalogPaginationProps = {
  page: number
  totalPages: number
  disabled?: boolean
  onChange: (page: number) => void
}

/** Daftar nomor halaman dengan elipsis, contoh: 1 … 4 5 6 … 12. */
function getPageItems(current: number, total: number): (number | 'ellipsis')[] {
  const pages = [...new Set([1, current - 1, current, current + 1, total])]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b)

  const items: (number | 'ellipsis')[] = []
  pages.forEach((p, i) => {
    const prev = pages[i - 1]
    if (prev !== undefined) {
      if (p - prev === 2) items.push(prev + 1)
      else if (p - prev > 2) items.push('ellipsis')
    }
    items.push(p)
  })
  return items
}

export function CatalogPagination({ page, totalPages, disabled, onChange }: CatalogPaginationProps) {
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Halaman katalog" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
      <Button
        variant="outline"
        size="icon"
        className="rounded-none"
        aria-label="Halaman sebelumnya"
        disabled={disabled || page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft />
      </Button>

      {getPageItems(page, totalPages).map((item, index) =>
        item === 'ellipsis' ? (
          <span key={`ellipsis-${index}`} aria-hidden className="px-1 text-sm text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={item}
            variant={item === page ? 'default' : 'outline'}
            className="min-w-8 rounded-none"
            aria-label={`Halaman ${item}`}
            aria-current={item === page ? 'page' : undefined}
            disabled={disabled}
            onClick={() => onChange(item)}
          >
            {item}
          </Button>
        ),
      )}

      <Button
        variant="outline"
        size="icon"
        className="rounded-none"
        aria-label="Halaman berikutnya"
        disabled={disabled || page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight />
      </Button>
    </nav>
  )
}
