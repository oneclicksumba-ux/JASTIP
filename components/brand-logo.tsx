import Image from 'next/image'
import Link from 'next/link'
import { SITE } from '@/lib/site'

/** Logo + nama brand. Dipakai di header dan footer agar selalu sama. */
export function BrandLink({ priority = false }: { priority?: boolean }) {
  return (
    <Link href="/" className="brand" aria-label={`${SITE.name}, beranda`}>
      <span className="brand-icon brand-logo">
        <Image src={SITE.logo} alt="" width={44} height={44} priority={priority} />
      </span>
      <span className="brand-copy">
        <b>
          {SITE.name}
          <span>.</span>
        </b>
        <small>KEBUTUHAN HARIAN LINTAS PULAU</small>
      </span>
    </Link>
  )
}
