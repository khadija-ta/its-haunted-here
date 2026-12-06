import { supabase } from './supabase.js'
import { STORY_COLUMNS, toStory } from './stories.js'

// Everything here is also enforced by the database (supabase/step4-moderation.sql).
export async function fetchQueue(city) {
  const [pending, reported] = await Promise.all([
    supabase.from('stories').select(STORY_COLUMNS).eq('city', city).eq('status', 'pending').order('created_at'),
    // "!inner" = only stories that have at least one report
    supabase.from('stories').select(`${STORY_COLUMNS}, reports!inner(reason)`).is('reports.resolved_at', null)
      .eq('city', city).eq('status', 'live').order('created_at'),
  ])
  if (pending.error) throw pending.error
  if (reported.error) throw reported.error
  return {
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
