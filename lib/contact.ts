/**
 * Helper kontak dan tautan. Tanpa dependensi, aman dipakai di server maupun client.
 */

/** "+62 821-4449-2032" atau "0821-4449-2032" -> "6282144492032" */
export function whatsappDigits(input: string): string {
  const digits = input.replace(/\D/g, '')
  return digits.startsWith('0') ? `62${digits.slice(1)}` : digits
}

export function whatsappUrl(number: string, message?: string): string {
  const base = `https://wa.me/${whatsappDigits(number)}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export function telUrl(number: string): string {
  return `tel:+${whatsappDigits(number)}`
}

export function mapsSearchUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
}

/** Hanya terima URL https (mencegah javascript: dan skema lain). */
export function isHttpsUrl(value: string | null | undefined): value is string {
  return typeof value === 'string' && /^https:\/\/\S+$/i.test(value)
}

/** Hanya terima URL embed resmi Google Maps untuk dipasang di iframe. */
export function isGoogleMapsEmbed(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.startsWith('https://www.google.com/maps/embed')
}
