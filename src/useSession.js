import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

// The signed-in session (or null). Stays signed in after a refresh.
export function useSession() {
  const [session, setSession] = useState(null)
  useEffect(() => {
    if (!supabase) return
    // Fires once straight away with any saved session, then on every sign in/out
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])
  return session
}
