import { supabase } from './supabase.js'

const NOT_SET_UP = 'The database isn’t set up yet.'

export const STORY_COLUMNS =
  'id, city, type, title, body, lat, lon, place_name, place_type, time_of_day, tags, created_at, profiles!author_id(display_name)'

// Database row -> the shape the map and story sheet use
export function toStory(row) {
  return {
    id: row.id,
    city: row.city,
    type: row.type,
    title: row.title,
    text: row.body,
    position: [row.lat, row.lon],
    place: row.place_name,
    placeType: row.place_type,
    timeOfDay: row.time_of_day,
    tags: row.tags ?? [],
    author: row.profiles?.display_name ?? 'Anonymous',
    date: new Date(row.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    votes: 0, // real counts arrive with voting (step 5)
    meToo: 0,
  }
}

// Approved stories only. The status filter matters: logged-in authors and
// moderators are allowed to read pending rows, which must not reach the map.
export async function fetchLiveStories() {
  if (!supabase) throw new Error(NOT_SET_UP)
  const { data, error } = await supabase
    .from('stories')
    .select(STORY_COLUMNS)
    .eq('status', 'live')
    .order('created_at')
  if (error) throw error
  return data.map(toStory)
}

// Saves a new story. The database itself sets the author and status "pending".
export async function createStory(s) {
  if (!supabase) throw new Error(NOT_SET_UP)
  const { error } = await supabase.from('stories').insert({
    city: s.city,
    type: s.type,
    title: s.title,
    body: s.text,
    lat: s.position[0],
    lon: s.position[1],
    place_name: s.placeName,
    place_type: s.placeType,
    time_of_day: s.timeOfDay,
    tags: s.tags,
  })
  if (error) throw error
}

// Sends a live story to its city's moderator.
export async function reportStory(storyId) {
  if (!supabase) throw new Error(NOT_SET_UP)
  const { error } = await supabase.from('reports').insert({ story_id: storyId })
  if (error && error.code !== '23505') throw error // 23505 = you already reported it
}
