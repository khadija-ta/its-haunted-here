import { useEffect, useRef, useState } from 'react'
import { searchPlaces } from './nominatim.js'
import { CITIES } from './data.js'

const IDLE = { status: 'idle', results: [] } // idle | loading | done | failed

export default function PlaceSearch({ cityKey, onPick, onClear }) {
  const [query, setQuery] = useState('')
  const [search, setSearch] = useState(IDLE)
  const running = useRef(null)
  const city = CITIES[cityKey]

  const stop = () => running.current?.abort()
  useEffect(() => () => running.current?.abort(), [])

  // Runs only when Search / Enter is pressed (Nominatim forbids search-as-you-type)
  const submit = () => {
    if (!query.trim()) return
    stop()
    const ctrl = new AbortController()
    running.current = ctrl
    setSearch({ status: 'loading', results: [] })
    searchPlaces(query, city.bounds, ctrl.signal)
      .then((results) => !ctrl.signal.aborted && setSearch({ status: 'done', results }))
      .catch(() => !ctrl.signal.aborted && setSearch({ status: 'failed', results: [] }))
  }

  const reset = () => {
    stop()
    setSearch(IDLE)
  }

  const pick = (result) => {
    reset()
    setQuery(result.name)
    document.activeElement?.blur() // closes the phone keyboard
    onPick(result)
  }

  const { status, results } = search

  return (
    <div className="search" onKeyDown={(e) => e.key === 'Escape' && reset()}>
      <div className="search-row" role="search">
        <label htmlFor="place-search" className="sr-only">Search for a place in {city.name}</label>
        <input
          id="place-search" type="search" enterKeyHint="search" autoComplete="off" value={query}
          placeholder={`Search a place in ${city.name}`}
          onChange={(e) => {
            setQuery(e.target.value)
            reset()
            if (!e.target.value) onClear?.()
          }}
          onKeyDown={(e) => {
            // Enter searches. preventDefault stops an outer form (the Post screen) from submitting.
            if (e.key === 'Enter') {
              e.preventDefault()
              submit()
            }
          }}
        />
        <button type="button" className="search-go" disabled={status === 'loading'} onClick={submit}>Search</button>
      </div>
      <div aria-live="polite">
        {status === 'loading' && <p className="search-msg">Searching…</p>}
        {status === 'failed' && <p className="search-msg">Search didn’t work. Check your connection and try again.</p>}
        {status === 'done' && results.length === 0 && (
          <p className="search-msg">Nothing found in {city.name}. Try another name.</p>
        )}
      </div>
      {results.length > 0 && (
        <ul className="search-results" aria-label="Search results">
          {results.map((r) => (
            <li key={r.id}>
              <button type="button" onClick={() => pick(r)}>
                <span>{r.name}</span>
                <small>{r.detail}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
