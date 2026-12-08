import { supabase } from './supabase.js'
import { STORY_COLUMNS, toStory } from './stories.js'

// Everything here is also enforced by the database (supabase/step4-moderation.sql).
export async function fetchQueue(city) {
  const [pending, reported, live] = await Promise.all([
    supabase.from('stories').select(STORY_COLUMNS).eq('city', city).eq('status', 'pending').order('created_at'),
    // "!inner" = only stories that have at least one report
    supabase.from('stories').select(`${STORY_COLUMNS}, reports!inner(reason)`).is('reports.resolved_at', null)
      .eq('city', city).eq('status', 'live').order('created_at'),
    // Every live story in this city, newest first, so old ones can be removed
    supabase.from('stories').select(STORY_COLUMNS).eq('city', city).eq('status', 'live').order('created_at', { ascending: false }),
  ])
  if (pending.error) throw pending.error
  if (reported.error) throw reported.error
  if (live.error) throw live.error
  return {
    live: live.data.map(toStory),
    pending: pending.data.map(toStory),
    reported: reported.data.map((row) => ({
      ...toStory(row),
      reportCount: row.reports.length,
      reportReasons: row.reports.map((r) => r.reason).filter(Boolean),
    })),
  }
}

export async function moderate(storyId, decision, reason = null) {
  const { error } = await supabase.rpc('moderate_story', { p_story: storyId, p_decision: decision, p_reason: reason })
  if (error) throw error
}
