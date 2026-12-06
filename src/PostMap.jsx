import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { createDarkMap } from './basemap.js'
import { pinIcon } from './pins.js'
import { CITIES } from './data.js'

// Small map where you tap to drop a pin. Reports taps to the parent;
// the parent decides whether the spot is inside the city.
export default function PostMap({ cityKey, location, type, focus, onTap }) {
  const el = useRef(null)
  const map = useRef(null)
  const marker = useRef(null)
  const onTapRef = useRef(onTap)
  const shownCity = useRef(cityKey) // the city the map is currently showing
  useEffect(() => {
    onTapRef.current = onTap
  }, [onTap])

  useEffect(() => {
    const c = CITIES[cityKey]
    // scrollWheelZoom off so scrolling the page with a mouse wheel doesn't zoom the map
    const m = createDarkMap(el.current, { scrollWheelZoom: false })
    m.setView(location ?? c.center, location ? 17 : 14) // a pin from the main map starts in view
    m.on('click', (e) => onTapRef.current?.(e.latlng))
    map.current = m
    return () => {
      m.remove()
      map.current = null
      marker.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Move to the other city when the toggle changes
  useEffect(() => {
    if (shownCity.current === cityKey) return // just opened: keep the view (it may be on a placed pin)
    shownCity.current = cityKey
    map.current?.flyTo(CITIES[cityKey].center, 14, { duration: 1 })
  }, [cityKey])

  // Move to a searched place (taps on the map don't re-centre it)
  useEffect(() => {
    if (focus) map.current?.flyTo(focus, 17, { duration: 1 })
  }, [focus])

  // Show the dropped pin, shaped like the chosen story type
  useEffect(() => {
    marker.current?.remove()
    marker.current = null
    if (location && map.current) {
      marker.current = L.marker(location, { icon: pinIcon({ type }), interactive: false, keyboard: false }).addTo(map.current)
    }
  }, [location, type])

  return <div ref={el} className="post-map" role="application" aria-label="Map. Tap to drop a pin for your story." />
}
