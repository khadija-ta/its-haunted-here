import { useCallback, useEffect, useState } from 'react'
import { StoryBody, StoryTitle } from './StoryParts.jsx'
import { fetchQueue, moderate } from './moderation.js'
import { CITIES, STORY_TYPES } from './data.js'
import { deleteStory } from './stories.js'

const TABS = { pending: 'Pending', reported: 'Reported', live: 'Live' }

function QueueCard({ story, onDecide, onDelete, canDecide, canDelete }) {
  const [rejecting, setRejecting] = useState(false)
  const [deleting, setDeleting] = useState(false) // asking "are you sure?"
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [lat, lon] = story.position

  const decide = async (decision) => {
    if (decision === 'rejected' && !reason.trim()) return setError('Add a short reason for the author.')
    setBusy(true)
    setError('')
    try {
      await onDecide(story, decision, reason.trim() || null)
    } catch {
      setError('That didn’t go through. Please try again.')
      setBusy(false)
    }
  }

  const remove = async () => {
    setBusy(true)
    setError('')
    try {
      await onDelete(story)
    } catch {
      setError('Couldn’t delete that. Please try again.')
      setBusy(false)
    }
  }

  return (
    <article className="queue-card">
      <span className={`badge badge-${story.type}`}>{STORY_TYPES[story.type].label}</span>
      {story.reportCount && (
        <>
          <p className="report-count">Reported {story.reportCount} {story.reportCount === 1 ? 'time' : 'times'}</p>
          <ul className="report-reasons" aria-label="Reasons given">
            {story.reportReasons.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </>
      )}
      <StoryTitle story={story} as="h2" />
      <StoryBody story={story} />
      <p>
        <a className="spot-link" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`}>
          Check the pinned spot (opens a map)
        </a>
      </p>

      {deleting ? (
        <div className="card-confirm queue-confirm">
          <p><strong>Delete this story?</strong> It will be removed for good, along with its votes, saves and reports.</p>
          <div className="actions">
            <button className="btn btn-delete" disabled={busy} onClick={remove}>{busy ? 'Deleting…' : 'Yes, delete'}</button>
            <button className="btn btn-outline" disabled={busy} onClick={() => { setDeleting(false); setError('') }}>Keep it</button>
          </div>
        </div>
      ) : !rejecting ? (
        <div className="actions">
          {canDecide && <button className="btn btn-main" disabled={busy} onClick={() => decide('live')}>Approve</button>}
          {canDecide && <button className="btn btn-outline" disabled={busy} onClick={() => setRejecting(true)}>Reject</button>}
          {canDelete && <button className="btn btn-delete" disabled={busy} onClick={() => setDeleting(true)}>Delete</button>}
        </div>
      ) : (
        <div>
          <label className="label" htmlFor={`reason-${story.id}`}>Reason (the author will see this)</label>
          <textarea
            id={`reason-${story.id}`} className="input" rows={2} maxLength={300} autoFocus value={reason}
            onChange={(e) => { setReason(e.target.value); setError('') }}
          />
          <div className="actions">
            <button className="btn btn-outline" disabled={busy} onClick={() => decide('rejected')}>Confirm reject</button>
            <button className="btn btn-link" disabled={busy} onClick={() => { setRejecting(false); setError('') }}>Cancel</button>
          </div>
        </div>
      )}
      {error && <p className="field-error" role="alert">{error}</p>}
    </article>
  )
}

export default function ModeratorQueue({ city, onBack }) {
  const [tab, setTab] = useState('pending')
  const [queue, setQueue] = useState(null)
  const [failed, setFailed] = useState(false)
  const [note, setNote] = useState('')

  const load = useCallback(
    () => fetchQueue(city).then((q) => { setQueue(q); setFailed(false) }).catch(() => setFailed(true)),
    [city],
  )
  useEffect(() => {
    load()
  }, [load])

  const decide = async (story, decision, reason) => {
    await moderate(story.id, decision, reason)
    setNote(decision === 'live' ? 'Approved. It’s on the map now.' : 'Rejected. It’s off the map.')
    await load()
  }

  const remove = async (story) => {
    await deleteStory(story.id)
    setNote('Deleted. It’s gone from the map.')
    await load()
  }

  const list = queue?.[tab] ?? []

  return (
    <main className="screen">
      <div className="screen-inner">
        <button className="btn btn-link back" onClick={onBack}>← Profile</button>
        <h1 className="screen-title">Moderator queue</h1>
        <p className="mod-badge">Moderator · {CITIES[city].name}</p>
        <p className="hint">Before approving, check for real living people’s names and private homes.</p>

        <div className="toggle" role="group" aria-label="Queue">
          {Object.entries(TABS).map(([key, label]) => (
            <button key={key} aria-pressed={tab === key} onClick={() => { setTab(key); setNote('') }}>
              {label}{queue ? ` (${queue[key].length})` : ''}
            </button>
          ))}
        </div>

        {note && <p className="inline-note" role="status">{note}</p>}
        {failed && (
          <p className="field-error" role="alert">
            Couldn’t load the queue. <button className="btn btn-link" onClick={load}>Try again</button>
          </p>
        )}
        {!queue && !failed && <p className="hint">Loading…</p>}
        {queue && list.length === 0 && <p className="coming-soon">{tab === 'live' ? 'No stories yet' : 'Nothing waiting'}</p>}
        {tab === 'reported' && list.length > 0 && <p className="hint">Approve keeps a story on the map and closes its reports.</p>}
        {tab === 'live' && list.length > 0 && <p className="hint">Every approved story in {CITIES[city].name}, newest first. Deleting is permanent.</p>}
        {list.map((story) => <QueueCard key={`${tab}-${story.id}`} story={story} onDecide={decide} onDelete={remove} canDecide={tab !== 'live'} canDelete={tab !== 'pending'} />)}
      </div>
    </main>
  )
}
