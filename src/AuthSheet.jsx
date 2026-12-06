import { useEffect } from 'react'
import AuthForm from './AuthForm.jsx'
import CloseButton from './CloseButton.jsx'

// Slides up from the bottom when someone tries to post, vote, save or report.
export default function AuthSheet({ onClose }) {
  useEffect(() => {
    // Esc closes this sheet only, not a story sheet underneath
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      onClose()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  // (The sheet goes away by itself once you're signed in: App only shows it while there's no session.)
  return (
    <section className="auth-sheet" role="dialog" aria-labelledby="sheet-title">
      <CloseButton className="sheet-close" label="Close sign in" onClick={onClose} />
      <AuthForm
        idPrefix="sheet" autoFocus
        intro={<p className="hint">You need an account to post, vote, save or report. Browsing is open to everyone.</p>}
      />
    </section>
  )
}
