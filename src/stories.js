import { supabase } from './supabase.js'

const NOT_SET_UP = 'The database isn’t set up yet.'

export const STORY_COLUMNS =
  'id, city, type, title, body, lat, lon, place_name, place_type, time_of_day, tags, created_at, upvote_count, metoo_count, place_in_title, source_label, source_url, profiles!author_id(display_name)'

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
    placeInTitle: row.place_in_title,
    placeType: row.place_type,
    timeOfDay: row.time_of_day,
    tags: row.tags ?? [],
    // Stories with no account behind them are the seed stories
    author: row.profiles?.display_name ?? 'It’s Haunted Here',
    sourceLabel: row.source_label,
    sourceUrl: row.source_url,
    date: new Date(row.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
    votes: row.upvote_count,
    meToo: row.metoo_count,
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

// Deletes one of your own stories. The database only allows this for the author;
// we also ask for the deleted row back, so "nothing was deleted" shows up as an error.
export async function deleteStory(id) {
  if (!supabase) throw new Error(NOT_SET_UP)
  const { data, error } = await supabase.from('stories').delete().eq('id', id).select('id')
  if (error) throw error
  if (!data?.length) throw new Error('That story couldn’t be deleted.')
}
