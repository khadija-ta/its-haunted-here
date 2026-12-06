import { useCallback, useEffect, useState } from 'react'
import { StoryTitle } from './StoryParts.jsx'
import { CITIES, STORY_TYPES } from './data.js'
import { fetchProfile } from './profile.js'

const STATUS = { pending: 'Pending', live: 'Live', rejected: 'Rejected' }

// Live stories are one big button that opens them on the map
function StoryCard({ story, onOpen }) {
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
    <li className="story-card">
      {live ? (
        <button className="card-body" onClick={() => onOpen(story)}>
          {content}
          <span className="card-open">Open on map →</span>
        </button>
      ) : (
        <div className="card-body">{content}</div>
      )}
      {story.status === 'rejected' && (
        <p className="card-reason"><strong>Moderator’s reason:</strong> {story.rejectReason || 'No reason given.'}</p>
      )}
    </li>
  )
}

function Section({ title, stories, empty, action, onAction, onOpen }) {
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
          {stories.map((s) => <StoryCard key={s.id} story={s} onOpen={onOpen} />)}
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
  return (
    <>
      <Section title="Your stories" stories={state.own} empty="No stories yet" action="Post a story" onAction={onPost} onOpen={onOpenStory} />
      <Section title="Saved stories" stories={state.saved} empty="Nothing saved yet" action="Explore the map" onAction={onExplore} onOpen={onOpenStory} />
    </>
  )
}
