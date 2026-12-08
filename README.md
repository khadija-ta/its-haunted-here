# It's Haunted Here

A mobile-first website for discovering and sharing ghost stories and local legends pinned to real places in **Ann Arbor** and **Lahore**. Final project for SI 535.

## What to install
- [Node.js](https://nodejs.org) version 20.19 or newer (or 22.12 or newer)

## Set up (once)
1. Open a terminal in this folder and run: `npm install`
2. Copy the example keys file: `cp .env.example .env`
3. Open `.env` and replace `your-carto-key-here` with your free CARTO key (`VITE_CARTO_KEY`).
   `.env` is private and is never committed to git.
4. Accounts (Supabase):
   - Create a free project at [supabase.com](https://supabase.com).
   - In **SQL Editor**, paste all of `supabase/setup.sql` and click **Run** (once).
   - In a new query, paste all of `supabase/step4-moderation.sql` and click **Run** (moderator queue and reports).
   - In a new query, paste all of `supabase/step5-reactions.sql` and click **Run** (votes, saves and report reasons).
   - In a new query, paste all of `supabase/step6-delete.sql` and click **Run** (lets people delete their own stories).
   - In a new query, paste all of `supabase/step7-moderator-delete.sql` and click **Run** (lets a moderator delete stories in their own city).
   - In a new query, paste all of `supabase/seed-stories.sql` and click **Run**. This adds the 28 seed stories (17 Ann Arbor, 11 Lahore). It is safe to run again: it only adds stories that are missing, and never touches stories people posted.
   - In **Authentication**, open the Email sign-in provider settings and turn **Confirm email** off.
   - Copy the project URL and the publishable (anon) key into `.env` as `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never use the secret / service_role key.

   Without these two keys the map has no stories, and accounts and posting don't work.

## Make someone a moderator
1. They create an account on the site (**Profile** > **Create account**, with their email, a display name and a password).
2. In Supabase **SQL Editor**, run this with their email and city (`ann-arbor` or `lahore`; one moderator per city):
```sql
insert into public.moderators (user_id, city)
  select id, 'ann-arbor' from auth.users where email = 'their-email@example.com';
```
3. They open **Profile** and tap **Moderator queue**.

## Put it online (Vercel)
1. At [vercel.com](https://vercel.com), sign in with GitHub, choose **Add New > Project** and import this repository.
2. Under **Environment Variables**, add the same `VITE_...` names and values as in your `.env`.
3. Click **Deploy**. After changing a variable, redeploy.

## Run it
```
npm run dev
```
Then open the address it prints (usually http://localhost:5173). For phone view, use your browser's device toolbar (Chrome: View → Developer → Developer Tools, then the phone/tablet icon; pick a 390px-wide phone).

If you change `.env`, stop the app (Ctrl+C) and run `npm run dev` again. You need an internet connection for the map, fonts and place names.

## What works so far
- **Map:** Ann Arbor / Lahore toggle, pins for approved stories from the database, and a legend.
- **Place search:** type a place and press Enter or **Search** to see up to 5 places in the selected city (Nominatim, following its [usage policy](https://operations.osmfoundation.org/policies/nominatim/), which forbids search-as-you-type).
- **Story sheet:** tap a pin to read its story. Lahore stories show Urdu tag labels.
- **Start a story from the map:** press and hold the map (phone) or double-click it (laptop) to open Post a story with the pin already there. Pinch and double-tap zoom still work on a phone.
- **Post a story:** tap **+**, search for the place (or tap the small map) to drop a pin inside the city, fill in the form and send it for review. It is saved as pending and stays off the map until approved. The place name under the map comes from Nominatim (OpenStreetMap).

- **Moderator queue:** each city's moderator approves or rejects (with a reason) pending and reported stories. Reported stories stay on the map until the moderator decides. The **Live** tab lists every approved story in the city, and a moderator can **Delete** one there or from the Reported tab (with an inline confirmation). Moderators can never delete stories in the other city.
- **Reactions:** upvote and "This happened to me too" (encounters only) count once per account and can be undone. Save keeps a private list. Report asks for a reason, once per person per story.
- **Profile:** your stories marked Pending, Live or Rejected (with the moderator's reason), your saved stories, and sign out. Tap a live or saved story to open it on the map. The three-dot menu on each of your stories has **Delete**, with an inline “Yes, delete / Keep it” confirmation. You can only delete your own stories, and the database enforces that too.
- **Locate me:** the target button asks for your location only when tapped, moves the map there with a pulsing dot and switches city if you're in Ann Arbor or Lahore. It needs the site to be on https (or localhost).
- **Hotspots:** 3 or more approved personal encounters within about 100 m glow red on the map. Tap the glow to zoom in. The map checks for new approvals every minute.
- **Accounts:** log in with your **email and password**. On **Profile** (when logged out) you see Email and Password with a **Log in** button and a separate **Create account** button. Tapping Create account adds a **Display name** field (shown on your stories); "I have an account" switches back. No confirmation email is needed, so you are signed in straight away. The same form slides up as a sheet when you try to post, vote, save or report while logged out. Browsing never needs an account.

## Not built yet

## Where things are
- `src/data.js`: cities, tags and other fixed lists
- `src/stories.js`: reading and saving stories
- `src/App.jsx`: screens and the bottom tab bar
- `supabase/setup.sql`: database tables and privacy rules
- `supabase/seed-stories.sql`: the 28 seed stories, plus the optional source and author fields
- `supabase/step4-moderation.sql`: moderator rules and reports
- `supabase/step5-reactions.sql`: votes, saves and report reasons
- `supabase/step6-delete.sql`: people can delete only their own stories
- `supabase/step7-moderator-delete.sql`: moderators can also delete stories in their own city
- `src/hotspots.js`: finds the hotspots
- `src/index.css`: colors, fonts and layout
- `src/nominatim.js`: place search and place names

## Credits
Map tiles © CARTO. Map data and place names © OpenStreetMap contributors.
