import { useEffect, useRef } from 'react'
import L from 'leaflet'
import { createDarkMap } from './basemap.js'
import { meIcon, pinIcon, searchIcon } from './pins.js'
import { CITIES, STORY_TYPES } from './data.js'

export default function MapView({ cityKey, stories, hotspots, onHotspot, onSelect, searchSpot, onMapTap, focus, me, onStartStory }) {
  const mapEl = useRef(null)
  const map = useRef(null)
  const onSelectRef = useRef(onSelect)
  const onHotspotRef = useRef(onHotspot)
  const onStartRef = useRef(onStartStory)
  useEffect(() => {
    onSelectRef.current = onSelect
    onHotspotRef.current = onHotspot
    onStartRef.current = onStartStory
  }, [onSelect, onHotspot, onStartStory])

  // Create the map once
  useEffect(() => {
    const m = createDarkMap(mapEl.current)
    // Hotspot glow lives in its own layer: above the map, below the pins (so pins stay tappable)
    m.createPane('hotspots').style.zIndex = 350

    const first = CITIES[cityKey]
    m.setView(first.center, first.zoom)
    map.current = m

    // Start a story from the map:
    //  - phone: press and hold for 0.6 s (a ring shows when it's registered), then lift your finger.
    //    We wait for the lift on purpose: otherwise the lift lands as a tap on the new screen.
    //  - laptop: double-click
    const el = m.getContainer()
    let timer = null
    let held = null // set once the hold is registered
    let ring = null
    let from = null
    let lastTouch = 0
    const cancel = () => {
      clearTimeout(timer)
      timer = null
      held = null
      ring?.remove()
      ring = null
    }
    const down = (e) => {
      if (e.pointerType === 'mouse') return
      lastTouch = Date.now()
      if (timer || held) return cancel() // a second finger means pinch-zoom, not a hold
      if (e.target.closest('.leaflet-marker-icon, .leaflet-control')) return // holding a pin does nothing
      from = { clientX: e.clientX, clientY: e.clientY }
      timer = setTimeout(() => {
        timer = null
        held = from
        navigator.vibrate?.(20)
        const at = m.mouseEventToContainerPoint(from)
        ring = document.createElement('div')
        ring.className = 'hold-ring'
        ring.style.left = `${at.x}px`
        ring.style.top = `${at.y}px`
        el.appendChild(ring)
      }, 600)
    }
    const move = (e) => (timer || held) && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > 10 && cancel() // they're dragging the map
    const up = () => {
      const spot = held
      cancel()
      // a moment later, so the lift's own tap hits this map and not the next screen
      if (spot) setTimeout(() => onStartRef.current?.(m.containerPointToLatLng(m.mouseEventToContainerPoint(spot))), 150)
    }
    const menu = (e) => Date.now() - lastTouch < 1500 && e.preventDefault() // no browser menu after a hold
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', cancel)
    el.addEventListener('contextmenu', menu)
    m.on('zoomstart', cancel)

    // Double-click / double-tap. We handle it ourselves, so a laptop double-click can start a story
    // without the map also starting to zoom. A touch just before means it's a phone double-tap,
    // which zooms in like it always did.
    m.doubleClickZoom.disable()
    m.on('dblclick', (e) => {
      if (e.originalEvent?.target?.closest?.('.leaflet-marker-icon, .leaflet-control')) return // on a pin: ignore
      if (Date.now() - lastTouch < 800) m.setZoomAround(e.containerPoint, Math.min(m.getZoom() + 1, m.getMaxZoom()))
      else onStartRef.current?.(e.latlng)
    })

    return () => {
      cancel()
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', cancel)
      el.removeEventListener('contextmenu', menu)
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
