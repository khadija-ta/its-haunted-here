# It's Haunted Here

A mobile-first website for discovering and sharing ghost stories and local legends pinned to real places in **Ann Arbor** and **Lahore**. Final project for SI 535.

## What to install
- [Node.js](https://nodejs.org) version 20.19 or newer (or 22.12 or newer)

## Set up (once)
1. Open a terminal in this folder and run: `npm install`
2. Copy the example keys file: `cp .env.example .env`
3. Open `.env` and replace `your-carto-key-here` with your free CARTO key (`VITE_CARTO_KEY`).
   `.env` is private and is never committed to git.

## Run it
```
npm run dev
```
Then open the address it prints (usually http://localhost:5173). For phone view, use your browser's device toolbar (Chrome: View → Developer → Developer Tools, then the phone/tablet icon; pick a 390px-wide phone).

If you change `.env`, stop the app (Ctrl+C) and run `npm run dev` again. You need an internet connection for the map, fonts and place names.

## What works so far
- **Map:** Ann Arbor / Lahore toggle, one placeholder pin of each story type per city, and a legend.
- **Story sheet:** tap a pin to read its story. Upvote, "This happened to me too" (encounters only), Save and Report respond on screen. Lahore stories show Urdu tag labels.
- **Post a story:** tap **+**, drop a pin inside the city, fill in the form and send it for review. The place name under the map comes from Nominatim (OpenStreetMap).

## Not built yet
- Database and accounts: nothing is saved, and refreshing the page resets everything. Submitted stories are held as "pending" and do not appear on the map.
- Profile (shows "Coming soon") and the moderator queue.
- Place search and the locate-me button (they are there to look at, but do nothing).
- Hotspots (shown in the legend only).

## Where things are
- `src/fakeData.js`: cities, tags and the placeholder stories
- `src/App.jsx`: screens and the bottom tab bar
- `src/index.css`: colors, fonts and layout

## Credits
Map tiles © CARTO. Map data and place names © OpenStreetMap contributors.
