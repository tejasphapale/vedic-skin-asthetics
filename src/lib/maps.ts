/** Google Maps helpers for clinic contact display. */

/** Search URL that opens Google Maps results for a free-text address. */
export function mapsSearchUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}

/**
 * Embed URL for the map iframe. Accepts either a maps_url stored in
 * clinic_settings (search or place URL) or falls back to the address.
 */
export function mapsEmbedUrl(mapsUrl: string | undefined | null, address?: string | null): string {
  const base = mapsUrl?.trim() || (address ? mapsSearchUrl(address) : '')
  if (!base) return ''
  try {
    const u = new URL(base)
    const host = u.hostname
    if (!host.includes('google') && !host.includes('goo.gl') && !host.includes('maps')) return base
    u.searchParams.set('output', 'embed')
    return u.toString()
  } catch {
    return base
  }
}
