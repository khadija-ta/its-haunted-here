import { useCallback, useEffect, useRef, useState } from 'react'
import { StoryTitle } from './StoryParts.jsx'
import { CITIES, STORY_TYPES } from './data.js'
import { fetchProfile } from './profile.js'
import { deleteStory } from './stories.js'

const STATUS = { pending: 'Pending', live: 'Live', rejected: 'Rejected' }

// Live stories are one big button that opens them on the map
function StoryCard({ story, onOpen, onDelete }) {
  // null → menu → confirm → deleting (or back to confirm with an error)
  const [step, setStep] = useState(null)
  const [error, setError] = useState('')
  const menuBtn = useRef(null)
  const close = () => { setStep(null); setError(''); menuBtn.current?.focus() }
  const remove = async () => {
    setStep('deleting')
    setError('')
    try {
      await deleteStory(story.id)
      onDelete(story.id)
    } catch (e) {
      setError(e.message || 'Couldn’t delete. Try again.')
      setStep('confirm')
    }
  }
  const content = (
    <>
      <span className="card-badges">
        <span className={`badge badge-${story.type}`}>{STORY_TYPES[story.type].label}</span>
        {story.status && <span className={`status status-${story.status}`}>{STATUS[story.status]}</span>}
      </span>
      <StoryTitle story={story} as="span" />
      <span className="card-meta">{CITIES[story.city].name} · {story.date}</span>
    </>
  )
  const live = !story.status || story.status === 'live'
  return (
    <li className="story-card" onKeyDown={(e) => e.key === 'Escape' && step && step !== 'deleting' && close()}>
      {onDelete && (
        <>
          <button
            ref={menuBtn} className="card-menu-btn" aria-label={`More options for ${story.title}`}
            aria-expanded={step === 'menu'} aria-haspopup="true" onClick={() => setStep(step ? null : 'menu')}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></svg>
          </button>
          {step === 'menu' && (
            <div className="card-menu">
              <button className="btn btn-report" onClick={() => setStep('confirm')}>Delete</button>
            </div>
          )}
        </>
      )}
      {live ? (
        <button className="card-body" onClick={() => onOpen(story)}>
          {content}
          <span className="card-open">Open on map →</span>
        </button>
      ) : (
        <div className="card-body">{content}</div>
      )}
      {(step === 'confirm' || step === 'deleting') && (
        <div className="card-confirm">
          <p><strong>Delete this story?</strong> It will be removed for good, along with its votes and saves.</p>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="actions">
            <button className="btn btn-delete" disabled={step === 'deleting'} onClick={remove}>
              {step === 'deleting' ? 'Deleting…' : 'Yes, delete'}
            </button>
            <button className="btn btn-outline" disabled={step === 'deleting'} onClick={close}>Keep it</button>
          </div>
        </div>
      )}
      {story.status === 'rejected' && (
        <p className="card-reason"><strong>Moderator’s reason:</strong> {story.rejectReason || 'No reason given.'}</p>
      )}
    </li>
  )
}

function Section({ title, stories, empty, action, onAction, onOpen, onDelete }) {
  return (
    <section className="profile-section">
      <h2 className="section-title">{title}</h2>
      {stories.length === 0 ? (
        <>
          <p className="coming-soon">{empty}</p>
          <button className="btn btn-main" onClick={onAction}>{action}</button>
        </>
      ) : (
        <ul className="card-list">
          {stories.map((s) => <StoryCard key={s.id} story={s} onOpen={onOpen} onDelete={onDelete} />)}
        </ul>
      )}
    </section>
  )
}

export default function ProfileLists({ userId, onOpenStory, onPost, onExplore }) {
  const [state, setState] = useState({ status: 'loading' })

  const load = useCallback(
    () => fetchProfile(userId)
      .then((data) => setState({ status: 'done', ...data }))
      .catch(() => setState({ status: 'failed' })),
    [userId],
  )
  useEffect(() => {
    load()
  }, [load])

  if (state.status === 'loading') return <p className="hint">Loading your stories…</p>
  if (state.status === 'failed') {
    return (
      <p className="field-error" role="alert">
        Couldn’t load your stories. <button className="btn btn-link" onClick={load}>Try again</button>
      </p>
    )
  }
  const removeOwn = (id) => setState((s) => ({ ...s, own: s.own.filter((x) => x.id !== id), saved: s.saved.filter((x) => x.id !== id) }))
  return (
    <>
      <Section title="Your stories" stories={state.own} empty="No stories yet" action="Post a story" onAction={onPost} onOpen={onOpenStory} onDelete={removeOwn} />
      <Section title="Saved stories" stories={state.saved} empty="Nothing saved yet" action="Explore the map" onAction={onExplore} onOpen={onOpenStory} />
    </>
  )
}
