import type { Metadata } from 'next'
import { PublicStore } from '@/components/public-store'
import { getCatalogPreview } from '@/lib/catalog'
import { isHttpsUrl, whatsappDigits } from '@/lib/contact'
import { SITE } from '@/lib/site'
import { getSiteContent } from '@/lib/site-content'

// Konten dibangun ulang di server paling lama setiap 60 detik.
export const revalidate = 60

export const metadata: Metadata = {
  alternates: { canonical: '/' },
}

export default async function HomePage() {
  const [catalog, content] = await Promise.all([getCatalogPreview(), getSiteContent()])
  const { settings } = content

  const sameAs = [settings.instagramUrl, settings.facebookUrl, settings.tiktokUrl].filter(isHttpsUrl)
  const phone = `+${whatsappDigits(settings.whatsappNumber)}`

  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE.url}/#organization`,
        name: SITE.name,
        url: SITE.url,
        logo: new URL(SITE.logo, SITE.url).toString(),
        description: SITE.description,
        telephone: phone,
        areaServed: [
          { '@type': 'City', name: 'Waingapu' },
          { '@type': 'AdministrativeArea', name: 'Sumba Timur' },
        ],
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: phone,
          contactType: 'customer service',
          areaServed: 'ID',
          availableLanguage: 'id',
        },
        ...(settings.address && {
          address: {
            '@type': 'PostalAddress',
            streetAddress: settings.address,
            addressLocality: 'Waingapu',
            addressCountry: 'ID',
          },
        }),
        ...(sameAs.length > 0 && { sameAs }),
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

  return (
    <>
      <script
        type="application/ld+json"
        // "<" di-escape agar data tidak bisa menutup tag script lebih awal.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, '\\u003c') }}
      />
      <PublicStore catalog={catalog} content={content} />
    </>
  )
}
