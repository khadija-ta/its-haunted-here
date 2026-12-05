import { supabase } from './supabase.js'

export default function ProfileScreen({ session, onSignIn }) {
  return (
    <main className="screen">
      <div className="screen-inner">
        <h1 className="screen-title">Profile</h1>
        {!supabase && <p className="hint">Accounts aren’t set up yet.</p>}
        {supabase && !session && (
          <>
            <p className="hint">Log in to see your profile.</p>
            <button className="btn btn-main" onClick={onSignIn}>Log in or create account</button>
          </>
        )}
        {session && (
          <>
            <p>Signed in as <strong>{session.user.user_metadata.display_name ?? 'Anonymous'}</strong></p>
            <p className="coming-soon">Coming soon</p>
            <p className="hint">Soon you’ll see your stories here, marked Pending, Live or Rejected.</p>
            <button className="btn btn-outline" onClick={() => supabase.auth.signOut()}>Log out</button>
          </>
        )}
      </div>
    </main>
  )
}
