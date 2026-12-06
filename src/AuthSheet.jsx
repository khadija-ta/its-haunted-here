import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'

// Slides up from the bottom when someone tries to post, vote, save or report.
export default function AuthSheet({ onClose }) {
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const emailInput = useRef(null)
  const isNew = mode === 'signup'

  useEffect(() => {
    emailInput.current?.focus({ preventScroll: true })
    // Esc closes this sheet only, not a story sheet underneath
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  const submit = async (e) => {
    e.preventDefault()
    if (!email.trim() || !password) return setError('Enter your email and password.')
    if (isNew && !name.trim()) return setError('Choose a display name.')
    if (isNew && password.length < 6) return setError('Use at least 6 characters for your password.')
    setBusy(true)
    setError('')
    try {
      const { data, error: failed } = isNew
        ? await supabase.auth.signUp({ email: email.trim(), password, options: { data: { display_name: name.trim() } } })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (failed) setError(failed.message)
      else if (!data.session) setError('Account created. Check your email to confirm it, then log in.')
      else return onClose()
    } catch {
      setError('Couldn’t reach the server. Check your connection and try again.')
    }
    setBusy(false)
  }

  return (
    <section className="auth-sheet" role="dialog" aria-labelledby="auth-title">
      <button className="sheet-close" aria-label="Close sign in" onClick={onClose}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
      <h2 id="auth-title" className="auth-title">{isNew ? 'Create account' : 'Log in'}</h2>
      <p className="hint">You need an account to post, vote, save or report. Browsing is open to everyone.</p>
      <form onSubmit={submit} noValidate>
        {isNew && (
          <>
            <label className="label" htmlFor="auth-name">Display name (shown on your stories)</label>
            <input id="auth-name" className="input" maxLength={30} autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} />
          </>
        )}
        <label className="label" htmlFor="auth-email">Email</label>
        <input ref={emailInput} id="auth-email" className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label" htmlFor="auth-password">Password</label>
        <input id="auth-password" className="input" type="password" autoComplete={isNew ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="field-error" role="alert">{error}</p>}
        <button className="btn btn-main btn-wide" type="submit" disabled={busy}>
          {busy ? 'One moment…' : isNew ? 'Create account' : 'Log in'}
        </button>
      </form>
      <button className="btn btn-link" onClick={() => { setMode(isNew ? 'signin' : 'signup'); setError('') }}>
        {isNew ? 'I already have an account' : 'New here? Create an account'}
      </button>
    </section>
  )
}
