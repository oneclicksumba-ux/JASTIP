import { ArrowUpRight, Clock3, MapPin, Phone } from 'lucide-react'
import {
  isGoogleMapsEmbed,
  isHttpsUrl,
  mapsSearchUrl,
  telUrl,
  whatsappUrl,
} from '@/lib/contact'
import { SITE } from '@/lib/site'
import type { SiteSettings } from '@/lib/site-content'

/** Kartu lokasi + Google Maps. Semua isinya dari tabel site_settings. */
export function LocationMap({ settings }: { settings: SiteSettings }) {
  const embedUrl = isGoogleMapsEmbed(settings.mapsEmbedUrl) ? settings.mapsEmbedUrl : null
  const openUrl = isHttpsUrl(settings.mapsUrl)
    ? settings.mapsUrl
    : mapsSearchUrl(`${SITE.name} ${settings.serviceArea}`)

  return (
    <div className="wg-map">
      <div className="wg-map-info">
        <span className="wg-kicker">LOKASI KAMI</span>
        <h3>{SITE.name}</h3>
        <p className="wg-map-area">{settings.serviceArea}</p>

        <ul className="wg-map-list">
          {settings.address && (
            <li>
              <MapPin size={16} aria-hidden />
              <span>{settings.address}</span>
            </li>
          )}
          {settings.serviceHours && (
            <li>
              <Clock3 size={16} aria-hidden />
              <span>{settings.serviceHours}</span>
            </li>
          )}
          <li>
            <Phone size={16} aria-hidden />
            <a href={telUrl(settings.whatsappNumber)}>{settings.whatsappNumber}</a>
          </li>
        </ul>

        <div className="wg-map-actions">
          <a
            className="wg-btn wg-btn--solid"
            href={whatsappUrl(settings.whatsappNumber, `Halo ${SITE.name}, saya ingin bertanya.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat WhatsApp
          </a>
          <a className="wg-btn" href={openUrl} target="_blank" rel="noopener noreferrer">
            Buka di Google Maps <ArrowUpRight size={16} />
          </a>
        </div>
      </div>

      {embedUrl && (
        <div className="wg-map-frame">
          <iframe
            src={embedUrl}
            title={`Peta lokasi ${SITE.name} di ${settings.serviceArea}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      )}
    </div>
  )
}
