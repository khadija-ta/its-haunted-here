import L from 'leaflet'

// Every pin sits in a box of at least 44×44 px (the minimum comfortable tap size),
// with the visible shape centered inside it, so small pins are still easy to tap.
const TAP = 44

// Pin look: shape + color, never color alone (styles live in index.css)
export function pinIcon(pin) {
  if (pin.type === 'legend') {
    // Gold dashed circle that grows with votes + retellings
    const size = Math.min(26 + ((pin.votes ?? 0) + (pin.retellings ?? 0) * 3) * 0.7, 72)
    const box = Math.max(size, TAP)
    return L.divIcon({
      className: 'pin-hit',
      html: `<div class="pin pin-legend" style="width:${size}px;height:${size}px"></div>`,
      iconSize: [box, box],
      iconAnchor: [box / 2, box / 2],
    })
  }
  return L.divIcon({
    className: 'pin-hit',
    html: `<div class="pin pin-${pin.type ?? 'draft'}"></div>`,
    iconSize: [TAP, TAP],
    iconAnchor: [TAP / 2, TAP / 2],
  })
}

// Temporary marker for a searched place
export function searchIcon() {
  return L.divIcon({ className: '', html: '<div class="pin pin-search"></div>', iconSize: [24, 24], iconAnchor: [12, 12] })
}

// "You are here": a small pulsing ice-blue dot, unlike any story pin
export function meIcon() {
  return L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [24, 24], iconAnchor: [12, 12] })
}
