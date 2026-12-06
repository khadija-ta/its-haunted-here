import { supabase } from './supabase.js'

// Everything here is also enforced by the database (supabase/step5-reactions.sql).
const DUPLICATE = '23505' // already there, which is fine

const check = ({ error }) => {
  if (error && error.code !== DUPLICATE) throw error
}

// What this person has already done, as { storyId: { upvoted, meToo, saved, reported } }
export async function fetchMine(userId) {
  const [votes, saves, reports] = await Promise.all([
    supabase.from('votes').select('story_id, kind').eq('user_id', userId),
    supabase.from('saves').select('story_id').eq('user_id', userId),
    supabase.from('reports').select('story_id').eq('reporter_id', userId),
  ])
  const mine = {}
  const mark = (result, key) => {
    if (result.error) throw result.error
    result.data.forEach((row) => {
      const k = typeof key === 'function' ? key(row) : key
      mine[row.story_id] = { ...mine[row.story_id], [k]: true }
    })
  }
  mark(votes, (row) => (row.kind === 'up' ? 'upvoted' : 'meToo'))
  mark(saves, 'saved')
  mark(reports, 'reported')
  return mine
}

// key: 'upvoted' | 'meToo' | 'saved'. on: true adds it, false removes it.
export async function setReaction(storyId, key, on) {
  if (key === 'saved') {
    check(on
      ? await supabase.from('saves').insert({ story_id: storyId })
      : await supabase.from('saves').delete().eq('story_id', storyId))
    return
  }
  const kind = key === 'upvoted' ? 'up' : 'metoo'
  check(on
    ? await supabase.from('votes').insert({ story_id: storyId, kind })
    : await supabase.from('votes').delete().eq('story_id', storyId).eq('kind', kind))
}

export async function sendReport(storyId, reason) {
  check(await supabase.from('reports').insert({ story_id: storyId, reason }))
}

export async function fetchCounts(storyId) {
  const { data, error } = await supabase.from('stories').select('upvote_count, metoo_count').eq('id', storyId).single()
  if (error) throw error
  return { votes: data.upvote_count, meToo: data.metoo_count }
}
