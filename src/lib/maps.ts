/** Google Maps helpers for clinic contact display. */

/** Search URL that opens Google Maps results for a free-text address. */
export function mapsSearchUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}

const GOOGLE_MAPS_HOSTS = /(^|\.)(google\.[a-z.]+|goo\.gl)$/

/**
 * Embed URL for the map iframe. Accepts a maps_url stored in
 * clinic_settings (search or place URL) or falls back to the address.
 * Google Maps embed requires the `output=embed` parameter on a
 * `/maps?q=` style URL, so search API URLs are normalised first.
 */
export function mapsEmbedUrl(mapsUrl: string | undefined | null, address?: string | null): string {
  const base = mapsUrl?.trim() || (address ? mapsSearchUrl(address) : '')
  if (!base) return ''
  try {
    const u = new URL(base)
    const host = u.hostname.toLowerCase()
    const isGoogle = GOOGLE_MAPS_HOSTS.test(host) || host.includes('maps')
    if (!isGoogle) return base

    // /maps/search/?api=1&query=Q  →  /maps?q=Q&output=embed
    if (u.pathname.includes('/maps/search') || u.searchParams.has('api')) {
      const q = u.searchParams.get('query') || u.searchParams.get('q') || address || ''
      return `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`
    }
    u.searchParams.set('output', 'embed')
    return u.toString()
  } catch {
    return base
  }
}
