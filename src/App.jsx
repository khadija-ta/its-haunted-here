import { useCallback, useMemo, useState } from 'react'
import AuthSheet from './AuthSheet.jsx'
import MapView from './MapView.jsx'
import ModeratorQueue from './ModeratorQueue.jsx'
import PlaceSearch from './PlaceSearch.jsx'
import PostScreen from './PostScreen.jsx'
import ProfileScreen from './ProfileScreen.jsx'
import StorySheet from './StorySheet.jsx'
import { CITIES } from './data.js'
import { findHotspots } from './hotspots.js'
import { cityAt, getPosition } from './locate.js'
import { createStory } from './stories.js'
import { supabase } from './supabase.js'
import { useModerator } from './useModerator.js'
import { useReactions } from './useReactions.js'
import { useSession } from './useSession.js'
import { useStories } from './useStories.js'

function Logo({ onClick }) {
  return (
    <a className="logo" href="/" aria-label="It's Haunted Here, back to map" onClick={(e) => { e.preventDefault(); onClick() }}>
      It’s <span className="logo-haunted">Haunted</span> Here
    </a>
  )
}

function Legend() {
  return (
    <section className="legend" aria-label="Map legend">
      <ul>
        <li><span className="key key-folklore" aria-hidden="true" />Local folklore</li>
        <li><span className="key key-encounter" aria-hidden="true" />Personal encounter</li>
        <li><span className="key key-legend" aria-hidden="true" />Invented legend</li>
        <li><span className="key key-hotspot" aria-hidden="true" />Hotspot</li>
      </ul>
      <p className="legend-tip">
        <span className="tip-touch">Hold the map to post a story there</span>
        <span className="tip-mouse">Double-click the map to post a story there</span>
      </p>
    </section>
  )
}

function TabBar({ screen: current, onGo }) {
  const screen = current === 'queue' ? 'profile' : current // the queue lives under Profile
  return (
    <nav className="tabbar" aria-label="Main">
      <button className={`tab ${screen === 'map' ? 'tab-active' : ''}`} aria-current={screen === 'map' ? 'page' : undefined} onClick={() => onGo('map')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14" /></svg>
        Map
      </button>
      <button
        className={`tab-plus ${screen === 'post' ? 'tab-plus-active' : ''}`}
        aria-label="Post a story" aria-current={screen === 'post' ? 'page' : undefined} onClick={() => onGo('post')}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16" /></svg>
      </button>
      <button className={`tab ${screen === 'profile' ? 'tab-active' : ''}`} aria-current={screen === 'profile' ? 'page' : undefined} onClick={() => onGo('profile')}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
        Profile
      </button>
    </nav>
  )
}

export default function App() {
  const [cityKey, setCityKey] = useState('ann-arbor')
  const [selectedId, setSelectedId] = useState(null)
  const [screen, setScreen] = useState('map') // 'map' | 'post' | 'profile' | 'queue'
  const { stories, status: storyStatus, retry, updateStory } = useStories(screen === 'map')
  const session = useSession()
  const [authOpen, setAuthOpen] = useState(false)
  const closeAuth = useCallback(() => setAuthOpen(false), [])
  // True if the action may go ahead; otherwise opens the sign-in sheet.
  // (Without Supabase keys there are no accounts, so everything is allowed.)
  const requireUser = () => {
    if (!supabase || session) return true
    setAuthOpen(true)
    return false
  }
  const [searchSpot, setSearchSpot] = useState(null) // temporary marker from search
  const clearSpot = useCallback(() => setSearchSpot(null), [])
  const [hotspotMsg, setHotspotMsg] = useState('')
  const [me, setMe] = useState(null) // your position, once you've tapped the locate button
  const [locating, setLocating] = useState(false)
  const [locateMsg, setLocateMsg] = useState('')
  const [focus, setFocus] = useState(null) // where the map should open, e.g. from Profile
  const [draftPin, setDraftPin] = useState(null) // a pin placed from the map, for the Post screen
  const [spotMsg, setSpotMsg] = useState('')
  const goTo = useCallback((next, pin = null) => {
    setDraftPin(pin)
    setSpotMsg('')
    setFocus(null)
    setSearchSpot(null)
    setHotspotMsg('')
    setAuthOpen(false)
    setSelectedId(null)
    setScreen(next)
  }, [])
  const userId = session?.user.id
  const reactions = useReactions(userId, screen, updateStory)
  const modCity = useModerator(userId, screen)
  const story = stories.find((s) => s.id === selectedId)
  const hotspots = useMemo(() => findHotspots(stories), [stories])
  const cityIsEmpty = !stories.some((s) => s.city === cityKey)
  const locate = async () => {
    if (locating) return
    setSelectedId(null)
    setLocateMsg('')
    setLocating(true)
    try {
      const position = await getPosition()
      const city = cityAt(position)
      if (!city) {
        setMe(null)
        setLocateMsg(`You’re outside Ann Arbor and Lahore. Showing ${CITIES[cityKey].name} instead.`)
      } else {
        setSearchSpot(null)
        setCityKey(city)
        setMe(position)
        setFocus(position)
      }
    } catch (error) {
      setLocateMsg(error.message)
    }
    setLocating(false)
  }

  // Press-and-hold / double-click on the map: open Post a story with a pin there
  const startStoryAt = (latlng) => {
    const spot = [latlng.lat, latlng.lng]
    const where = cityAt(spot)
    if (where === cityKey) return goTo('post', spot)
    setSelectedId(null)
    setSpotMsg(where
      ? `That spot is in ${CITIES[where].name}. Switch the city at the top first.`
      : `That spot is outside ${CITIES[cityKey].name}. Try a spot inside the city.`)
  }

  const closeSheet = useCallback(() => setSelectedId(null), [])
  const openOnMap = (s) => {
    goTo('map')
    setCityKey(s.city)
    setFocus(s.position)
    setSelectedId(s.id)
  }

  return (
    <div className="app">
      {screen === 'map' && (
        <>
          <MapView cityKey={cityKey} stories={stories} hotspots={hotspots} onHotspot={(count) => { setSelectedId(null); setHotspotMsg(`Hotspot: ${count} encounters here`) }} onSelect={(id) => { setHotspotMsg(''); setSelectedId(id) }} searchSpot={searchSpot} onMapTap={clearSpot} focus={focus} me={me} onStartStory={startStoryAt} />

          <header className="top">
            <Logo onClick={closeSheet} />
            <div className="toggle" role="group" aria-label="Choose city">
              {Object.entries(CITIES).map(([key, city]) => (
                <button key={key} aria-pressed={cityKey === key} onClick={() => { setSearchSpot(null); setFocus(null); setLocateMsg(''); setHotspotMsg(''); setSpotMsg(''); setCityKey(key) }}>
                  {city.name}
                </button>
              ))}
            </div>
            <PlaceSearch
              key={cityKey}
              cityKey={cityKey}
              onPick={(spot) => { setSelectedId(null); setSearchSpot(spot) }}
              onClear={() => setSearchSpot(null)}
            />
            {spotMsg && (
              <div className="map-msg" role="status">
                <span>{spotMsg}</span>
                <button className="btn btn-link" onClick={() => setSpotMsg('')}>Dismiss</button>
              </div>
            )}
            {hotspotMsg && (
              <div className="map-msg" role="status">
                <span>{hotspotMsg}</span>
                <button className="btn btn-link" onClick={() => setHotspotMsg('')}>Dismiss</button>
              </div>
            )}
            {locateMsg && (
              <div className="map-msg" role="status">
                <span>{locateMsg}</span>
                <button className="btn btn-link" onClick={() => setLocateMsg('')}>Dismiss</button>
              </div>
            )}
            {storyStatus === 'failed' && (
              <div className="map-msg" role="alert">
                Couldn’t load stories. <button className="btn btn-link" onClick={retry}>Try again</button>
              </div>
            )}
            {storyStatus === 'done' && cityIsEmpty && (
              <p className="map-msg" role="status">No stories in {CITIES[cityKey].name} yet.</p>
            )}
          </header>

          <Legend />
          <button className="locate" aria-label={locating ? 'Finding your location' : 'Show my location'} aria-busy={locating} disabled={locating} onClick={locate}>
            {locating ? (
              <span className="spinner" aria-hidden="true" />
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.5" /><circle cx="12" cy="12" r="7.5" /><path d="M12 2v3m0 14v3M2 12h3m14 0h3" /></svg>
            )}
          </button>
          {story && (
            <StorySheet
              key={story.id}
              story={story}
              state={reactions.stateFor(story.id)}
              requireUser={requireUser}
              onToggle={(key) => requireUser() && reactions.toggle(story, key)}
              onReport={(reason) => reactions.report(story.id, reason)}
              onClose={closeSheet}
            />
          )}
        </>
      )}

      {screen === 'post' && (
        <PostScreen
          cityKey={cityKey}
          stories={stories}
          initialPin={draftPin}
          onCityChange={setCityKey}
          requireUser={requireUser}
          onSubmit={createStory}
          onGoMap={() => goTo('map')}
        />
      )}
      {(screen === 'profile' || (screen === 'queue' && !modCity)) && (
        <ProfileScreen
          session={session} modCity={modCity} onSignIn={() => setAuthOpen(true)} onOpenQueue={() => goTo('queue')}
          onOpenStory={openOnMap} onPost={() => goTo('post')} onExplore={() => goTo('map')} onClose={() => goTo('map')}
        />
      )}
      {screen === 'queue' && modCity && <ModeratorQueue city={modCity} onBack={() => goTo('profile')} />}
      {authOpen && !session && <AuthSheet onClose={closeAuth} />}

      <TabBar screen={screen} onGo={goTo} />
    </div>
  )
}
