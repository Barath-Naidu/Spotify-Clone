# PulseWave — Spotify-Inspired Web Music Player

**PulseWave** is a responsive, dark-themed music streaming web application built exclusively with **HTML5, CSS3, and Vanilla JavaScript (ES6+)**. Designed around a modern desktop-first streaming layout with adaptive tablet and mobile support, it pairs a persistent bottom audio player with real-time search, custom playlist management, liked songs, and client-side SPA routing backed by `localStorage`.

---

## Features

- **Real Audio Playback Engine**
  - Play, pause, previous (with smart 3-second restart), next, and automatic advance on track end.
  - Interactive seek/progress bar with live time preview while scrubbing and accurate time/duration display.
  - Volume slider with mute toggle (`M` shortcut) and persistent preferences.
  - Shuffle mode (non-repeating queue randomization) and 3-stage Repeat mode (`off` → `all` → `one`).
  - Playback loading spinner, active track equalizer animation, and graceful playback error banner with a **Skip to Next** recovery action.
  - Keyboard shortcuts: `Space` (play/pause), `M` (mute/unmute), `Enter` (activate focused track/card), `Escape` (close modals).

- **Multi-View SPA Navigation**
  - **Home**: Time-of-day greeting, Quick Picks grid, Recently Played, Made For You curated mixes, Popular Albums, and Trending Tracks.
  - **Search**: Instant dynamic search across song titles, artists, albums, genres, and moods; genre filter chips; clear-search button; and friendly empty state.
  - **Your Library**: Filterable overview (`All`, `Playlists`, `Albums`) of saved playlists, Liked Songs, and albums.
  - **Playlist Details**: Custom hero banner, track count & total duration, Play All, Rename/Edit modal, Delete confirmation modal, remove-track action, and empty-playlist track suggestions.
  - **Liked Songs**: Dedicated Liked Songs view with live counters synced across sidebar, top bar, and player.
  - **Album & Curated Mix Views**: Dedicated detail pages with full tracklists and collection playback controls.
  - Browser-like **Back / Forward** history navigation buttons synchronized with URL hashes (`#home`, `#search`, `#library`, `#liked`, `#playlist/<id>`, `#album/<id>`, `#mix/<id>`).

- **Persistence via `localStorage`**
  - Automatically saves user-created playlists, playlist tracks, liked songs, recently played history, volume/mute state, shuffle/repeat preferences, and last selected track.

- **24 Royalty-Free Sample Tracks**
  - Includes 24 original synthesized `.m4a` (AAC) instrumental tracks across 8 albums and 8 genres (`Synthwave`, `Lo-Fi Beats`, `Ambient`, `Deep House`, `Indie Chill`, `Jazz Hop`, `Acoustic`, `Electronic`) with matching custom SVG artwork.

---

## Technologies Used

- **HTML5**: Semantic layout (`<aside>`, `<header>`, `<main>`, `<footer>`, `<nav>`), `<audio>` playback API, ARIA attributes, and accessible modal dialogs.
- **CSS3**: CSS Grid & Flexbox layouts, custom properties (theming), smooth micro-interactions, custom range input styling, keyframe equalizer/toast animations, and responsive media queries (`1024px`, `768px`, `440px`).
- **Vanilla JavaScript (ES6+ Modules)**: Modular architecture without any external libraries or frameworks.

---

## Screenshots

> Launch the app locally (see **How to Run Locally** below) to explore the Desktop (`1280×800`), Tablet (`≤1024px`), and Mobile (`≤768px`) views:
>
> - **Desktop View**: Full left navigation & library sidebar, main discovery feed with quick-pick grid and album cards, and persistent bottom audio player.
> - **Playlist & Liked Songs View**: Gradient collection hero header, play/rename/delete toolbar, and interactive track table with hover play & equalizer indicators.
> - **Mobile View**: Slide-over navigation drawer, adaptive card grid, compact mini-player with top edge progress bar, and thumb-friendly bottom navigation tabs.

---

## Folder Structure

```text
spotify clone/
├── index.html                  # Semantic HTML5 application shell & modals
├── README.md                   # Project documentation
├── assets/
│   ├── audio/                  # 24 local .m4a (AAC) instrumental tracks
│   ├── icons/
│   │   └── logo.svg            # PulseWave brand emblem
│   └── images/                 # Custom SVG album, mix, and fallback artwork
├── css/
│   ├── style.css               # Design tokens, layout grid, cards, tables, modals, toasts
│   ├── player.css              # Bottom player bar, sliders, error banner, controls
│   └── responsive.css          # Tablet & mobile breakpoints, drawer, bottom tab bar
└── js/
    ├── app.js                  # Application bootstrap, view rendering, event delegation
    ├── data.js                 # Music catalog (24 tracks, 8 albums, 4 mixes, helpers)
    ├── navigation.js           # Client-side router, history stack, hash sync
    ├── player.js               # HTML5 Audio controller, queue, shuffle/repeat, error handling
    ├── playlist.js             # Playlist CRUD, Liked Songs, and modal management
    ├── search.js               # Live search query and genre filter controller
    └── storage.js              # Safe localStorage persistence layer
```

---

## How to Run Locally

Because the application uses native ES6 JavaScript modules (`<script type="module">`), serve the project over HTTP rather than opening `index.html` via `file://`:

### Option 1: Python (built-in on macOS / Linux)
```bash
cd "spotify clone"
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

### Option 2: Node.js (`serve`)
```bash
cd "spotify clone"
npx serve -l 8000
```
Then open `http://localhost:8000` in your browser.

### Option 3: VS Code Live Server
Open the project folder in VS Code and click **Go Live** using the Live Server extension.

---

## Key JavaScript Concepts Demonstrated

- **ES6+ Modules & Separation of Concerns**: Clean boundaries between data (`data.js`), persistence (`storage.js`), routing (`navigation.js`), audio engine (`player.js`), playlist state (`playlist.js`), search (`search.js`), and UI orchestration (`app.js`).
- **Event Delegation**: Global click and keyboard listeners using `.closest(...)` for dynamically rendered track rows, cards, like buttons, and route links.
- **State Synchronization**: Keeping sidebar counts, topbar badges, player controls, and active track highlights synchronized without unnecessary DOM thrashing.
- **Safe HTML Rendering & Defensive Storage**: Escaping user-supplied playlist names/descriptions (`escapeHtml`) and guarding `localStorage` reads/writes against malformed JSON or quota issues.
- **HTML5 Audio Lifecycle & Media Session API**: Handling `loadedmetadata`, `timeupdate`, `waiting`, `canplay`, `ended`, `error`, and `navigator.mediaSession` metadata.
