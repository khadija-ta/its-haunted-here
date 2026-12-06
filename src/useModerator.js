import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

// The city this person moderates, or null. Checked again on each screen change.
export function useModerator(userId, screen) {
  const [role, setRole] = useState({ userId: null, city: null })
  useEffect(() => {
    if (!supabase || !userId) return
    let current = true
    supabase.from('moderators').select('city').eq('user_id', userId).maybeSingle()
      .then(({ data, error }) => current && !error && setRole({ userId, city: data?.city ?? null }))
    return () => {
      current = false
    }
  }, [userId, screen])
  return userId && role.userId === userId ? role.city : null
}
