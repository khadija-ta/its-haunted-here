import { useCallback, useEffect, useState } from 'react'
import { fetchLiveStories } from './stories.js'

// Loads approved stories each time the map is opened.
export function useStories(active) {
  const [state, setState] = useState({ status: 'loading', stories: [] })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!active) return
    let current = true
    fetchLiveStories()
      .then((stories) => current && setState({ status: 'done', stories }))
      .catch(() => current && setState((s) => ({ ...s, status: 'failed' })))
    return () => {
      current = false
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
