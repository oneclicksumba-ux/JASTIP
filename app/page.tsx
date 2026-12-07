import type { Metadata } from 'next'
import { PublicStore } from '@/components/public-store'
import { getCatalogPreview } from '@/lib/catalog'
import { SITE } from '@/lib/site'

// Katalog dibangun ulang di server paling lama setiap 60 detik.
export const revalidate = 60

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE.url}/#organization`,
      name: SITE.name,
      url: SITE.url,
      description: SITE.description,
      areaServed: { '@type': 'City', name: 'Waingapu' },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE.url}/#website`,
      url: SITE.url,
      name: SITE.name,
      inLanguage: 'id-ID',
      publisher: { '@id': `${SITE.url}/#organization` },
    },
  ],
}

export default async function HomePage() {
  const catalog = await getCatalogPreview()

  return (
    <>
      <script
        type="application/ld+json"
        // "<" di-escape agar data tidak bisa menutup tag script lebih awal.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <PublicStore catalog={catalog} />
    </>
  )
}
