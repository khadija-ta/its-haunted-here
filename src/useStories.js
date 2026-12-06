import { useCallback, useEffect, useState } from 'react'
import { fetchLiveStories } from './stories.js'

// Loads approved stories when the map opens, then checks again every minute.
export function useStories(active) {
  const [state, setState] = useState({ status: 'loading', stories: [] })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!active) return
    let current = true
    const load = () =>
      fetchLiveStories()
        .then((stories) => current && setState((s) => (
          // Keep the same list when nothing changed, so the map isn't redrawn for nothing
          s.status === 'done' && JSON.stringify(s.stories) === JSON.stringify(stories) ? s : { status: 'done', stories }
        )))
        // A failed background refresh shouldn't hide stories we already have
        .catch(() => current && setState((s) => (s.status === 'done' ? s : { ...s, status: 'failed' })))
    load()
    // Pick up newly approved stories (and hotspots) while the map is open
    const timer = setInterval(load, 60000)
    const onVisible = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      current = false
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [active, attempt])

  const retry = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading' }))
    setAttempt((n) => n + 1)
  }, [])

  const updateStory = useCallback((id, change) => {
    setState((s) => ({ ...s, stories: s.stories.map((st) => (st.id === id ? { ...st, ...change } : st)) }))
  }, [])

  return { ...state, retry, updateStory }
}
