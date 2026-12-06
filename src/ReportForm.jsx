import { useState } from 'react'

export default function ReportForm({ onSend, onCancel }) {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!reason.trim()) return setError('Add a short reason.')
    setBusy(true)
    setError('')
    try {
      await onSend(reason.trim())
    } catch {
      setError('Your report wasn’t sent. Please try again.')
      setBusy(false)
    }
  }

  return (
    <form className="report-form" onSubmit={submit} noValidate>
      <label className="label" htmlFor="report-reason">Why are you reporting this?</label>
      <textarea
        id="report-reason" className="input" rows={3} maxLength={300} autoFocus value={reason}
        onChange={(e) => { setReason(e.target.value); setError('') }}
      />
      {error && <p className="field-error" role="alert">{error}</p>}
      <div className="actions">
        <button type="submit" className="btn btn-outline" disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
        <button type="button" className="btn btn-link" disabled={busy} onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
