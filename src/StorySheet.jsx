import { useEffect, useRef, useState } from 'react'
import ReportForm from './ReportForm.jsx'
import { StoryBody, StoryTitle } from './StoryParts.jsx'
import { STORY_TYPES } from './data.js'

export default function StorySheet({ story, state, requireUser, onToggle, onReport, onClose }) {
  const [reporting, setReporting] = useState(false)
  const closeBtn = useRef(null)
  const [dragY, setDragY] = useState(0)
  const [dragging, setDragging] = useState(false)
  const startY = useRef(0)

  // Move keyboard focus into the sheet, and let Esc close it
  useEffect(() => {
    closeBtn.current?.focus({ preventScroll: true })
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [story.id, onClose])

  // Swipe down to close. On a phone you can start anywhere on the sheet, as long as the
  // story text is scrolled to the top (otherwise swiping down just scrolls it back up).
  const bodyRef = useRef(null)
  const touch = useRef({ y: 0, ok: false })
  const onTouchStart = (e) => {
    const onHandle = e.target.closest('.sheet-handle-area')
    touch.current = { y: e.touches[0].clientY, ok: Boolean(onHandle) || (bodyRef.current?.scrollTop ?? 0) <= 0 }
  }
  const onTouchMove = (e) => {
    const dy = e.touches[0].clientY - touch.current.y
    if (!touch.current.ok) return
    if (dy > 0) {
      setDragging(true)
      setDragY(dy)
    } else if (!dragging) {
      touch.current.ok = false // they're scrolling the story up, not closing it
    }
  }
  const finishDrag = () => {
    if (!dragging) return
    setDragging(false)
    if (dragY > 100) onClose()
    setDragY(0)
  }

  // Mouse (laptop): drag the handle down
  const onDown = (e) => {
    if (e.pointerType !== 'mouse') return
    startY.current = e.clientY
    setDragging(true)
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const onMove = (e) => e.pointerType === 'mouse' && dragging && setDragY(Math.max(0, e.clientY - startY.current))
  const onUp = (e) => e.pointerType === 'mouse' && finishDrag()

  const isEncounter = story.type === 'encounter'

  return (
    <section
      className="sheet"
      role="dialog"
      aria-label="Story"
      style={{ transform: `translateY(${dragY}px)`, transition: dragging ? 'none' : undefined }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={finishDrag}
      onTouchCancel={finishDrag}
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

      <div className="sheet-body" ref={bodyRef}>
        <span className={`badge badge-${story.type}`}>{STORY_TYPES[story.type].label}</span>

        <StoryTitle story={story} />
        <StoryBody story={story} />

        <div className="actions">
          <button className="btn btn-main" aria-pressed={!!state.upvoted} disabled={state.loading} onClick={() => onToggle('upvoted')}>
            ▲ {state.upvoted ? 'Upvoted' : 'Upvote'} · {story.votes}
          </button>
          {isEncounter && (
            <button className="btn btn-outline" aria-pressed={!!state.meToo} disabled={state.loading} onClick={() => onToggle('meToo')}>
              This happened to me too · {story.meToo}
            </button>
          )}
          <button className="btn btn-link" aria-pressed={!!state.saved} disabled={state.loading} onClick={() => onToggle('saved')}>
            {state.saved ? 'Saved' : 'Save'}
          </button>
          <button className="btn btn-report" disabled={state.loading || state.reported || reporting} onClick={() => requireUser() && setReporting(true)}>
            {state.reported ? 'Reported' : 'Report'}
          </button>
        </div>
        {reporting && !state.reported && <ReportForm onSend={onReport} onCancel={() => setReporting(false)} />}
        {state.justReported && <p className="inline-note" role="status">Sent for review!</p>}
        {state.error && <p className="field-error" role="alert">{state.error}</p>}
      </div>
    </section>
  )
}
