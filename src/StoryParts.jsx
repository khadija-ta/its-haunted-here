import { TAGS } from './data.js'

// Title with the place name in red Creepster, when the title mentions it
export function StoryTitle({ story, as: Heading = 'h1' }) {
  // Seed stories say exactly which part to highlight; for other stories we look for the place name
  const spot = story.placeInTitle || story.place?.split(',')[0]
  const at = spot ? story.title.toLowerCase().indexOf(spot.toLowerCase()) : -1
  return (
    <Heading className="story-title">
      {at < 0 ? story.title : (
        <>
          {story.title.slice(0, at)}
          <span className="story-place">{story.title.slice(at, at + spot.length)}</span>
          {story.title.slice(at + spot.length)}
        </>
      )}
    </Heading>
  )
}

// Place line, "what happened" tags, story text, author and date
export function StoryBody({ story }) {
  const details = [story.place, story.placeType, story.timeOfDay].filter(Boolean).join(' · ')
  const isLahore = story.city === 'lahore'
  return (
    <>
      {details && <p className="meta">{details}</p>}
      <ul className="tags" aria-label="What happened">
        {story.tags.filter((id) => TAGS[id]).map((id) => {
          const t = TAGS[id]
          return (
            <li key={id} className="tag">
              {t.label}
              {isLahore && t.urdu && (
                <>
                  {' · '}
                  <span lang="ur" dir="rtl" className="urdu">{t.urdu}</span> {t.roman}
                </>
              )}
            </li>
          )
        })}
      </ul>
      <p className="story-text">{story.text}</p>
      <p className="meta">{story.author} · {story.date}</p>
    </>
  )
}

// "Source: …" line at the bottom of a seed story. A link when there's a web address,
// plain grey text when there isn't. (Stories posted on the site have no source.)
export function SourceLine({ story }) {
  if (!story.sourceLabel) return null
  if (!/^https?:\/\//.test(story.sourceUrl ?? '')) return <p className="source">Source: {story.sourceLabel}</p>
  return (
    <p className="source">
      <a className="source-link" href={story.sourceUrl} target="_blank" rel="noopener noreferrer">
        Source: {story.sourceLabel}<span className="sr-only"> (opens in a new tab)</span>
      </a>
    </p>
  )
}
