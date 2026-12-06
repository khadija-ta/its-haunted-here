import { useEffect, useRef, useState } from 'react'
import { StoryBody, StoryTitle } from './StoryParts.jsx'
import { STORY_TYPES } from './data.js'

export default function StorySheet({ story, state, onChange, onReport, onClose }) {
  const closeBtn = useRef(null)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startY = useRef(0)

  // Move keyboard focus into the sheet, and let Esc close it
  useEffect(() => {
    closeBtn.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [story.id, onClose])

  // Drag the handle down to close
  const onDown = (e) => {
    startY.current = e.clientY
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => dragging && setDragY(Math.max(0, e.clientY - startY.current))
  const onUp = () => {
    setDragging(false)
    if (dragY > 100) onClose()
    setDragY(0)
  }

  const isEncounter = story.type === 'encounter'
  const votes = story.votes + (state.upvoted ? 1 : 0)
  const meToo = story.meToo + (state.meToo ? 1 : 0)

  return (
    <section
      className="sheet"
      role="dialog"
      aria-label="Story"
      style={{ transform: `translateY(${dragY}px)`, transition: dragging ? 'none' : undefined }}
    >
      <div
        className="sheet-handle-area"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="sheet-handle" aria-hidden="true" />
      </div>
      <button ref={closeBtn} className="sheet-close" aria-label="Close story" onClick={onClose}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>

      <div className="sheet-body">
        <span className={`badge badge-${story.type}`}>{STORY_TYPES[story.type].label}</span>

        <StoryTitle story={story} />
        <StoryBody story={story} />

        <div className="actions">
          <button className="btn btn-main" aria-pressed={state.upvoted} onClick={() => onChange({ upvoted: !state.upvoted })}>
            ▲ {state.upvoted ? 'Upvoted' : 'Upvote'} · {votes}
          </button>
          {isEncounter && (
            <button className="btn btn-outline" aria-pressed={state.meToo} onClick={() => onChange({ meToo: !state.meToo })}>
              This happened to me too · {meToo}
            </button>
          )}
          <button className="btn btn-link" aria-pressed={state.saved} onClick={() => onChange({ saved: !state.saved })}>
            {state.saved ? 'Saved' : 'Save'}
          </button>
          <button className="btn btn-report" disabled={state.reported} onClick={onReport}>
            Report
          </button>
        </div>
        {state.reported && (
          <p className="inline-note" role="status">Sent for review!</p>
        )}
        {state.reportFailed && (
          <p className="field-error" role="alert">Your report wasn’t sent. Please try again.</p>
        )}
      </div>
    </section>
  )
}
