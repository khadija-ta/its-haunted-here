// Place names and place search from Nominatim (OpenStreetMap).
// Usage policy: https://operations.osmfoundation.org/policies/nominatim/
// - Only run after a tap or pressing Search. NO search-as-you-type (forbidden).
// - One request at a time, at most one per second, shared by both lookups below.
// - Results are cached so the same question isn't asked twice.
// - The browser identifies the site by sending its address (the Referer header).
const BASE = 'https://nominatim.openstreetmap.org'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const aborted = () => new DOMException('Aborted', 'AbortError')

let chain = Promise.resolve() // makes requests go one after another
let lastStart = 0
const cache = new Map()

function request(url, read, signal) {
  if (cache.has(url)) return Promise.resolve(cache.get(url))

  const run = chain.then(async () => {
    if (signal?.aborted) throw aborted()
    if (cache.has(url)) return cache.get(url)
    const wait = lastStart + 1100 - Date.now()
    if (wait > 0) await sleep(wait)
    if (signal?.aborted) throw aborted()
    lastStart = Date.now()
    const res = await fetch(url, { signal, headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`Nominatim ${res.status}`)
    const result = read(await res.json())
    cache.set(url, result)
    return result
  })
  chain = run.catch(() => {}) // a failed request must not block the next one
  return run
}

function nameFrom(data) {
  const a = data.address ?? {}
  const first = data.name || a.road || a.pedestrian || a.footway || a.neighbourhood || a.suburb
  const city = a.city || a.town || a.village || a.city_district || a.county
  const parts = [first, city].filter(Boolean)
  if (parts.length === 2 && parts[0] === parts[1]) parts.pop()
  if (parts.length) return parts.join(', ')
  // No house numbers: stories shouldn't point at private homes
  return (data.display_name ?? '').split(',').slice(0, 2).join(',').trim() || null
}

// Map position -> place name
export function reverseGeocode(lat, lon, signal) {
  const url = `${BASE}/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=en&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}`
  return request(url, nameFrom, signal)
}

// Typed words -> up to 5 places inside `bounds` ([[south, west], [north, east]])
export function searchPlaces(query, bounds, signal) {
  const [[south, west], [north, east]] = bounds
  const params = new URLSearchParams({
    format: 'jsonv2',
    limit: '5',
    'accept-language': 'en',
    viewbox: `${west},${north},${east},${south}`,
    bounded: '1', // only results inside the box
    q: query.trim().replace(/\s+/g, ' ').toLowerCase(),
  })
  const read = (list) =>
    list.slice(0, 5).map((r) => {
      const parts = (r.display_name ?? '').split(',').map((p) => p.trim()).filter(Boolean)
      const name = r.name || parts[0]
      return {
        id: r.place_id,
        name,
        detail: parts.filter((p) => p !== name).slice(0, 3).join(', '),
        position: [Number(r.lat), Number(r.lon)],
      }
    })
  return request(`${BASE}/search?${params}`, read, signal)
}
