import L from 'leaflet'
import { CITIES } from './data.js'

// Which city (if any) a position is inside. Uses the same rough boxes as the Post screen.
export function cityAt([lat, lon]) {
  return Object.keys(CITIES).find((key) => L.latLngBounds(CITIES[key].bounds).contains([lat, lon])) ?? null
}

const ERRORS = {
  1: 'Location is blocked. Allow it for this site in your browser settings, then tap the button again.',
  2: 'Couldn’t work out where you are. Try again in a moment.',
  3: 'Finding you took too long. Try again.',
}

// Asks the browser for the current position. Call this ONLY from a button tap:
// the browser shows its permission question at that moment.
export function getPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      return reject(new Error('This browser can’t share your location.'))
    }
    navigator.geolocation.getCurrentPosition(
      (p) => resolve([p.coords.latitude, p.coords.longitude]),
      (e) => reject(new Error(ERRORS[e.code] ?? ERRORS[2])),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 30000 },
    )
  })
}
