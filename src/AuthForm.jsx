import { useEffect, useRef, useState } from 'react'
import { supabase } from './supabase.js'

// Email + password. Starts as "Log in". Tapping "Create account" changes the fields
// (adds a display name) and the buttons; "I already have an account" switches back.
// `intro` is shown under the title (the sign-in sheet and the Profile page each have their own).
export default function AuthForm({ idPrefix = 'auth', autoFocus = false, intro = null }) {
  const [mode, setMode] = useState('login') // 'login' | 'create'
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const emailInput = useRef(null)
  const isNew = mode === 'create'

  useEffect(() => {
    if (autoFocus) emailInput.current?.focus({ preventScroll: true }) // plain autofocus would make the page jump
  }, [autoFocus])

  const switchTo = (next) => {
    setMode(next)
    setError('')
  }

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
      if (failed) {
        setError(
          /already registered/i.test(failed.message) ? 'There’s already an account with this email. Log in instead.'
            : /invalid login/i.test(failed.message) ? 'Wrong email or password.'
              : failed.message,
        )
      } else if (!data.session) {
        setError('Account created. Check your email to confirm it, then log in.')
      }
      // Otherwise the app notices the new session by itself and swaps to the signed-in view.
    } catch {
      setError('Couldn’t reach the server. Check your connection and try again.')
    }
    setBusy(false)
  }

  return (
    <>
      <h2 id={`${idPrefix}-title`} className="auth-title">{isNew ? 'Create account' : 'Log in'}</h2>
      {intro}
      <form onSubmit={submit} noValidate>
        {isNew && (
          <>
            <label className="label" htmlFor={`${idPrefix}-name`}>Display name (shown on your stories)</label>
            <input id={`${idPrefix}-name`} className="input" maxLength={30} autoComplete="nickname" value={name} onChange={(e) => setName(e.target.value)} />
          </>
        )}
        <label className="label" htmlFor={`${idPrefix}-email`}>Email</label>
        <input ref={emailInput} id={`${idPrefix}-email`} className="input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label" htmlFor={`${idPrefix}-password`}>Password</label>
        <input
          id={`${idPrefix}-password`} className="input" type="password" autoComplete={isNew ? 'new-password' : 'current-password'}
          value={password} onChange={(e) => setPassword(e.target.value)}
        />
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="auth-actions">
          {isNew ? (
            <>
              <button className="btn btn-main" type="submit" disabled={busy}>{busy ? 'One moment…' : 'Create account'}</button>
              <button className="btn btn-outline" type="button" disabled={busy} onClick={() => switchTo('login')}>I have an account</button>
            </>
          ) : (
            <>
              <button className="btn btn-main" type="submit" disabled={busy}>{busy ? 'One moment…' : 'Log in'}</button>
              <button className="btn btn-outline" type="button" disabled={busy} onClick={() => switchTo('create')}>Create account</button>
            </>
          )}
        </div>
      </form>
    </>
  )
}
