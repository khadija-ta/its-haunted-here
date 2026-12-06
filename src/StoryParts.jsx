import { TAGS } from './data.js'

// Title with the place name in red Creepster, when the title mentions it
export function StoryTitle({ story, as: Heading = 'h1' }) {
  const spot = story.place?.split(',')[0]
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
