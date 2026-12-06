import { STORY_COLUMNS, toStory } from './stories.js'
import { supabase } from './supabase.js'

// This person's own stories (every status) and the stories they saved.
export async function fetchProfile(userId) {
  const [own, saved] = await Promise.all([
    // The author filter matters: moderators can also read other people's stories
    supabase.from('stories').select(`${STORY_COLUMNS}, status, reject_reason`)
      .eq('author_id', userId).order('created_at', { ascending: false }),
    // Only saved stories that are still live
    supabase.from('saves').select(`created_at, stories!inner(${STORY_COLUMNS}, status)`)
      .eq('user_id', userId).eq('stories.status', 'live').order('created_at', { ascending: false }),
  ])
  if (own.error) throw own.error
  if (saved.error) throw saved.error
  return {
    own: own.data.map((row) => ({ ...toStory(row), status: row.status, rejectReason: row.reject_reason })),
    saved: saved.data.map((row) => toStory(row.stories)),
  }
}
