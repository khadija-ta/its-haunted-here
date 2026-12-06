import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { createDarkMap } from './basemap.js'
import { meIcon, pinIcon, searchIcon } from './pins.js'
import { CITIES, STORY_TYPES } from './data.js'

export default function MapView({ cityKey, stories, hotspots, onHotspot, onSelect, searchSpot, onMapTap, focus, me }) {
  const mapEl = useRef(null)
  const map = useRef(null)
  const onSelectRef = useRef(onSelect)
  const onHotspotRef = useRef(onHotspot)
  useEffect(() => {
    onSelectRef.current = onSelect
    onHotspotRef.current = onHotspot
  }, [onSelect, onHotspot])

  // Create the map once
  useEffect(() => {
    const m = createDarkMap(mapEl.current)
    // Hotspot glow lives in its own layer: above the map, below the pins (so pins stay tappable)
    m.createPane('hotspots').style.zIndex = 350

    const first = CITIES[cityKey]
    m.setView(first.center, first.zoom)
    map.current = m
    return () => {
      m.remove()
      map.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Story pins (redrawn when the stories arrive from the database)
  useEffect(() => {
    if (!map.current) return
    const layer = L.layerGroup().addTo(map.current)
    stories.forEach((pin) => {
      const name = `${STORY_TYPES[pin.type].label}: ${pin.title}`
      L.marker(pin.position, { icon: pinIcon(pin), title: name, alt: name })
        .on('click', () => onSelectRef.current?.(pin.id))
        .addTo(layer)
    })
    return () => {
      layer.remove()
    }
  }, [stories])

  // Fly to the city when the toggle changes
  useEffect(() => {
    const city = CITIES[cityKey]
    map.current?.flyTo(city.center, city.zoom, { duration: 1.2 })
  }, [cityKey])

  // Open on one particular story (declared after the city effect, so it wins)
  useEffect(() => {
    if (focus) map.current?.setView(focus, 17)
  }, [focus])

  // Hotspot glows. Tapping one (not a pin) shows a label and zooms in a little.
  useEffect(() => {
    const m = map.current
    if (!m) return
    const layer = L.layerGroup().addTo(m)
    const renderer = L.svg({ pane: 'hotspots' })
    hotspots.forEach((h) => {
      L.circle(h.center, {
        radius: h.radius, pane: 'hotspots', renderer, className: 'hotspot',
        stroke: false, fillColor: '#D42F1E', fillOpacity: 0.4,
      })
        .on('click', (e) => {
          L.DomEvent.stopPropagation(e)
          onHotspotRef.current?.(h.count)
          m.flyTo(h.center, Math.min(m.getZoom() + 1, 18), { duration: 0.8 })
        })
        .addTo(layer)
    })
    return () => {
      layer.remove()
      renderer.remove()
    }
  }, [hotspots])

  // Your location
  useEffect(() => {
    if (!map.current || !me) return
    const marker = L.marker(me, { icon: meIcon(), interactive: false, keyboard: false, zIndexOffset: -500 }).addTo(map.current)
    return () => {
      marker.remove()
    }
  }, [me])

  // Drop a temporary marker on a searched place and move there.
  // It goes away when you tap the map, clear the search or switch city.
  useEffect(() => {
    const m = map.current
    if (!m || !searchSpot) return
    const marker = L.marker(searchSpot.position, { icon: searchIcon(), alt: searchSpot.name, title: searchSpot.name })
      .bindTooltip(searchSpot.name, { permanent: true, direction: 'bottom', offset: [0, 12] })
      .addTo(m)
    m.flyTo(searchSpot.position, 17, { duration: 1.2 })
    m.on('click', onMapTap)
    return () => {
      marker.remove()
      m.off('click', onMapTap)
    }
  }, [searchSpot, onMapTap])

  return <div ref={mapEl} className="map" />
}
