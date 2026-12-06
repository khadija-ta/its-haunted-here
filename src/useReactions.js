import { useEffect, useRef, useState } from 'react'
import { fetchCounts, fetchMine, sendReport, setReaction } from './reactions.js'

// The signed-in person's upvotes, "me too"s, saves and reports.
export function useReactions(userId, screen, updateStory) {
  const [data, setData] = useState({ owner: null, map: {}, failed: false })
  const busy = useRef(new Set()) // stops double taps sending twice

  useEffect(() => {
    if (!userId) return
    let current = true
    fetchMine(userId)
      .then((map) => current && setData({ owner: userId, map, failed: false }))
      .catch(() => current && setData({ owner: userId, map: {}, failed: true }))
    return () => {
      current = false
    }
  }, [userId, screen])

  // Never show one person's reactions to the next person who logs in
  const mine = userId && data.owner === userId ? data : null

  const patch = (id, change) => setData((d) => ({ ...d, map: { ...d.map, [id]: { ...d.map[id], ...change } } }))

  const toggle = async (story, key) => {
    const tag = `${story.id}:${key}`
    if (!mine || busy.current.has(tag)) return
    busy.current.add(tag)
    const on = !mine.map[story.id]?.[key]
    const count = { upvoted: 'votes', meToo: 'meToo' }[key]
    patch(story.id, { [key]: on, error: '' }) // show it straight away
    if (count) updateStory(story.id, { [count]: Math.max(0, story[count] + (on ? 1 : -1)) })
    try {
      await setReaction(story.id, key, on)
      if (count) updateStory(story.id, await fetchCounts(story.id)) // the true totals
    } catch {
      patch(story.id, { [key]: !on, error: 'That didn’t save. Please try again.' })
      if (count) updateStory(story.id, { [count]: story[count] })
    }
    busy.current.delete(tag)
  }

  // Throws if it fails, so the report form can keep what was typed
  const report = async (storyId, reason) => {
    await sendReport(storyId, reason)
    patch(storyId, { reported: true, justReported: true })
  }

  const stateFor = (id) => ({
    ...mine?.map[id],
    loading: Boolean(userId) && !mine,
    error: mine?.failed ? 'Couldn’t load your votes and saves. Refresh to try again.' : mine?.map[id]?.error,
  })

  return { stateFor, toggle, report }
}
