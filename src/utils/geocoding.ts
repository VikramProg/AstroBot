export interface GeocodeResult {
  displayName: string
  lat: number
  lon: number
}

export async function geocodeCity(
  query: string,
  signal?: AbortSignal,
): Promise<GeocodeResult[]> {
  const trimmed = query.trim()
  if (trimmed.length < 3) return []

  const url = new URL('https://nominatim.openstreetmap.org/search')
  url.searchParams.set('q', trimmed)
  url.searchParams.set('format', 'json')
  url.searchParams.set('limit', '5')
  url.searchParams.set('addressdetails', '0')

  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Geocoding request failed (${response.status})`)
  }

  const data: Array<{ display_name: string; lat: string; lon: string }> =
    await response.json()

  return data.map((item) => ({
    displayName: item.display_name,
    lat: Number(item.lat),
    lon: Number(item.lon),
  }))
}
