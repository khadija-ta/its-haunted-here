import CloseButton from './CloseButton.jsx'
import ProfileLists from './ProfileLists.jsx'
import { CITIES } from './data.js'
import { supabase } from './supabase.js'

export default function ProfileScreen({ session, modCity, onSignIn, onOpenQueue, onOpenStory, onPost, onExplore, onClose }) {
  return (
    <main className="screen">
      <div className="screen-inner">
        <div className="screen-head">
          <h1 className="screen-title">Profile</h1>
          <CloseButton label="Close profile and go to the map" onClick={onClose} />
        </div>
        {!supabase && <p className="hint">Accounts aren’t set up yet.</p>}
        {supabase && !session && (
          <>
            <p>Log in to see your stories and the places you’ve saved.</p>
            <button className="btn btn-main" onClick={onSignIn}>Log in or create account</button>
          </>
        )}
        {session && (
          <>
            <div className="profile-head">
              <p className="profile-name">{session.user.user_metadata.display_name ?? 'Anonymous'}</p>
              <button className="btn btn-outline" onClick={() => supabase.auth.signOut()}>Sign out</button>
            </div>
            {modCity && (
              <>
                <p className="mod-badge">Moderator · {CITIES[modCity].name}</p>
                <p>
                  <a className="spot-link" href="/" onClick={(e) => { e.preventDefault(); onOpenQueue() }}>Moderator queue →</a>
                </p>
              </>
            )}
            {/* key: a different account starts with a fresh, empty list */}
            <ProfileLists key={session.user.id} userId={session.user.id} onOpenStory={onOpenStory} onPost={onPost} onExplore={onExplore} />
          </>
        )}
      </div>
    </main>
  )
}
