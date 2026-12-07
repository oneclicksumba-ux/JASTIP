import { PublicStore } from '@/components/public-store'
import { getCatalogPreview } from '@/lib/catalog'

// Katalog dibangun ulang di server paling lama setiap 60 detik.
export const revalidate = 60

export default async function HomePage() {
  const catalog = await getCatalogPreview()
  return <PublicStore catalog={catalog} />
}
