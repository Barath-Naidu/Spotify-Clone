import {
  ALBUMS,
  CURATED_MIXES,
  FALLBACK_ARTWORK,
  GENRES,
  TRACKS,
  TRENDING_IDS,
  formatTime,
  getAlbumById,
  getTrackById,
  getTracksByAlbum,
} from "./data.js";
import { createNavigator } from "./navigation.js";
import { createPlayer } from "./player.js";
import { createPlaylistManager } from "./playlist.js";
import { createSearchController } from "./search.js";
import { storage } from "./storage.js";

// HTML Escaping for safe rendering of user-generated strings
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function showToast(message, variant = "default") {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `toast ${variant === "success" ? "toast-success" : variant === "error" ? "toast-error" : ""}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(8px)";
    toast.style.transition = "opacity 180ms ease, transform 180ms ease";
    setTimeout(() => toast.remove(), 200);
  }, 2600);
}

const ICONS = {
  play: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"/></svg>`,
  pause: `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>`,
  heart: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`,
  addPlaylist: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M14 10H2v2h12v-2zm0-4H2v2h12V6zm4 8v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zM2 16h8v-2H2v2z"/></svg>`,
  remove: `<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>`,
};

document.addEventListener("DOMContentLoaded", () => {
  const viewContainer = document.getElementById("view-container");
  const sidebarListEl = document.getElementById("sidebar-library-list");
  const topbarLikedCountEl = document.getElementById("topbar-liked-count");
  const sidebar = document.getElementById("sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const sidebarCloseBtn = document.getElementById("sidebar-close-btn");

  let libraryFilter = "all"; // 'all' | 'playlists' | 'albums'

  function closeMobileDrawer() {
    sidebar.classList.remove("open");
    sidebarBackdrop.hidden = true;
  }

  function openMobileDrawer() {
    sidebar.classList.add("open");
    sidebarBackdrop.hidden = false;
  }

  mobileMenuBtn?.addEventListener("click", openMobileDrawer);
  sidebarCloseBtn?.addEventListener("click", closeMobileDrawer);
  sidebarBackdrop?.addEventListener("click", closeMobileDrawer);

  // Initialize Modules
  const playlistMgr = createPlaylistManager({
    onUpdate: () => {
      renderSidebarLibrary();
      player.syncLikedButton(playlistMgr.getLikedIds());
      renderCurrentView();
    },
    onNavigate: (view, param) => navigator.navigate(view, param),
    onToast: showToast,
  });

  const player = createPlayer({
    onStateChange: () => {
      syncPlayingIndicators();
      player.syncLikedButton(playlistMgr.getLikedIds());
    },
    onTrackPlay: () => {
      if (navigator.getCurrentRoute().view === "home") {
        renderCurrentView();
      }
    },
    onError: (msg) => showToast(msg, "error"),
    onLikeToggle: (trackId) => playlistMgr.toggleLike(trackId),
    onAddToPlaylist: (trackId) => playlistMgr.openAddToPlaylistModal(trackId),
    onTitleClick: (track) => navigator.navigate("album", track.albumId),
  });

  const searchCtrl = createSearchController({
    inputEl: document.getElementById("global-search-input"),
    clearBtn: document.getElementById("clear-search-btn"),
    onFocusNavigate: () => {
      if (navigator.getCurrentRoute().view !== "search") {
        navigator.navigate("search");
      }
    },
    onSearchChange: () => {
      if (navigator.getCurrentRoute().view === "search") {
        renderSearchView();
      }
    },
  });

  const navigator = createNavigator({
    backBtn: document.getElementById("nav-back-btn"),
    forwardBtn: document.getElementById("nav-forward-btn"),
    onRouteChange: (route) => {
      closeMobileDrawer();
      renderView(route);
      document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" });
    },
  });

  document.getElementById("create-playlist-btn")?.addEventListener("click", () => {
    closeMobileDrawer();
    playlistMgr.openCreateModal();
  });

  // Render Sidebar Library
  function renderSidebarLibrary() {
    const likedCount = playlistMgr.getLikedIds().length;
    if (topbarLikedCountEl) topbarLikedCountEl.textContent = String(likedCount);

    const playlists = playlistMgr.getPlaylists();
    const likedHtml = `
      <button type="button" class="library-item" data-route="liked" data-sidebar-route="#liked" role="listitem">
        <div class="library-thumb library-thumb-liked" aria-hidden="true">♥</div>
        <div class="library-item-info">
          <div class="library-item-name">Liked Songs</div>
          <div class="library-item-sub">Playlist • ${likedCount} ${likedCount === 1 ? "song" : "songs"}</div>
        </div>
      </button>
    `;

    const playlistsHtml = playlists
      .map((pl) => {
        const count = pl.trackIds.length;
        const art = playlistMgr.getPlaylistArtwork(pl);
        return `
          <button type="button" class="library-item" data-route="playlist" data-param="${escapeHtml(pl.id)}" data-sidebar-route="#playlist/${encodeURIComponent(pl.id)}" role="listitem">
            <img src="${escapeHtml(art)}" alt="" class="library-thumb" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
            <div class="library-item-info">
              <div class="library-item-name">${escapeHtml(pl.name)}</div>
              <div class="library-item-sub">Playlist • ${count} ${count === 1 ? "track" : "tracks"}</div>
            </div>
          </button>
        `;
      })
      .join("");

    sidebarListEl.innerHTML = likedHtml + playlistsHtml;
    navigator.refreshActiveIndicators();
  }

  // Shared UI Components
  function renderTrackCard(track, queueIds) {
    const { currentTrackId, isPlaying } = player.getState();
    const active = track.id === currentTrackId;
    const playingNow = active && isPlaying;
    const queueAttr = escapeHtml(JSON.stringify(queueIds));

    return `
      <article class="music-card ${active ? "is-playing" : ""}" data-track-card="${escapeHtml(track.id)}" data-queue="${queueAttr}" tabindex="0">
        <div class="card-media">
          <img src="${escapeHtml(track.artwork)}" alt="${escapeHtml(track.title)} cover" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
          <button type="button" class="card-play-btn" data-play-track="${escapeHtml(track.id)}" data-queue="${queueAttr}" aria-label="${playingNow ? "Pause" : "Play"} ${escapeHtml(track.title)}">
            ${playingNow ? ICONS.pause : ICONS.play}
          </button>
        </div>
        <div class="card-body">
          <div class="card-title">${escapeHtml(track.title)}</div>
          <div class="card-subtitle">${escapeHtml(track.artist)}</div>
          <div class="card-meta-row">
            <span class="genre-tag">${escapeHtml(track.genre)}</span>
            <span class="muted" style="font-size:0.75rem">${formatTime(track.duration)}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderAlbumCard(album) {
    const albumTracks = getTracksByAlbum(album.id);
    const queueAttr = escapeHtml(JSON.stringify(albumTracks.map((t) => t.id)));
    const firstId = albumTracks[0]?.id || "";
    const { currentTrackId, isPlaying } = player.getState();
    const isAlbumActive = albumTracks.some((t) => t.id === currentTrackId);
    const playingNow = isAlbumActive && isPlaying;

    return `
      <article class="music-card ${isAlbumActive ? "is-playing" : ""}" data-route="album" data-param="${escapeHtml(album.id)}" tabindex="0">
        <div class="card-media">
          <img src="${escapeHtml(album.artwork)}" alt="${escapeHtml(album.title)} cover" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
          <button type="button" class="card-play-btn" data-play-track="${escapeHtml(firstId)}" data-queue="${queueAttr}" aria-label="Play album ${escapeHtml(album.title)}">
            ${playingNow ? ICONS.pause : ICONS.play}
          </button>
        </div>
        <div class="card-body">
          <div class="card-title">${escapeHtml(album.title)}</div>
          <div class="card-subtitle">${escapeHtml(album.artist)} • ${album.year}</div>
          <div class="card-meta-row">
            <span class="genre-tag">${escapeHtml(album.genre)}</span>
          </div>
        </div>
      </article>
    `;
  }

  function renderMixCard(mix) {
    const queueAttr = escapeHtml(JSON.stringify(mix.trackIds));
    const firstId = mix.trackIds[0] || "";
    const { currentTrackId, isPlaying } = player.getState();
    const active = mix.trackIds.includes(currentTrackId);
    const playingNow = active && isPlaying;

    return `
      <article class="music-card" data-route="mix" data-param="${escapeHtml(mix.id)}" tabindex="0">
        <div class="card-media">
          <img src="${escapeHtml(mix.artwork)}" alt="${escapeHtml(mix.title)} cover" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
          <button type="button" class="card-play-btn" data-play-track="${escapeHtml(firstId)}" data-queue="${queueAttr}" aria-label="Play ${escapeHtml(mix.title)}">
            ${playingNow ? ICONS.pause : ICONS.play}
          </button>
        </div>
        <div class="card-body">
          <div class="card-title">${escapeHtml(mix.title)}</div>
          <div class="card-subtitle">${escapeHtml(mix.description)}</div>
        </div>
      </article>
    `;
  }

  function renderTrackTable(tracks, queueIds, options = {}) {
    const { playlistId = null } = options;
    const { currentTrackId, isPlaying } = player.getState();
    const queueAttr = escapeHtml(JSON.stringify(queueIds));

    const rows = tracks
      .map((track, idx) => {
        const active = track.id === currentTrackId;
        const playingNow = active && isPlaying;
        const liked = playlistMgr.isLiked(track.id);
        return `
          <div class="track-row ${active ? "is-playing" : ""}" data-track-row="${escapeHtml(track.id)}" data-queue="${queueAttr}" tabindex="0">
            <div class="track-index-cell">
              <span class="track-num">${idx + 1}</span>
              <span class="track-row-play-icon" aria-hidden="true">
                ${
                  playingNow
                    ? `<span class="eq-bars"><span></span><span></span><span></span></span>`
                    : ICONS.play
                }
              </span>
            </div>

            <div class="track-main-cell">
              <img src="${escapeHtml(track.artwork)}" alt="" class="track-thumb" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
              <div class="track-text">
                <div class="track-name">${escapeHtml(track.title)}</div>
                <div class="track-artist">${escapeHtml(track.artist)}</div>
              </div>
            </div>

            <div class="track-album-cell">
              <button type="button" class="track-album-link" data-route="album" data-param="${escapeHtml(track.albumId)}">${escapeHtml(track.album)}</button>
            </div>

            <div class="track-actions-cell">
              <button type="button" class="icon-btn like-btn ${liked ? "liked" : ""}" data-like-track="${escapeHtml(track.id)}" data-tooltip="${liked ? "Unlike" : "Like"}" aria-label="${liked ? "Remove from Liked Songs" : "Add to Liked Songs"}" aria-pressed="${liked}">
                ${ICONS.heart}
              </button>
              <button type="button" class="icon-btn" data-add-track="${escapeHtml(track.id)}" data-tooltip="Add to playlist" aria-label="Add ${escapeHtml(track.title)} to playlist">
                ${ICONS.addPlaylist}
              </button>
              ${
                playlistId
                  ? `<button type="button" class="icon-btn" data-remove-from-playlist="${escapeHtml(playlistId)}" data-track-id="${escapeHtml(track.id)}" data-tooltip="Remove from playlist" aria-label="Remove ${escapeHtml(track.title)} from playlist">${ICONS.remove}</button>`
                  : ""
              }
            </div>

            <div class="track-duration-cell">${formatTime(track.duration)}</div>
          </div>
        `;
      })
      .join("");

    return `
      <div class="track-table" role="table" aria-label="Track list">
        <div class="track-table-header" role="row">
          <div>#</div>
          <div>Title</div>
          <div>Album</div>
          <div style="text-align:right">Actions</div>
          <div style="text-align:right">Time</div>
        </div>
        ${rows}
      </div>
    `;
  }

  // Views
  function renderHomeView() {
    const recentIds = storage.getRecentlyPlayed();
    const recentTracks = recentIds.map((id) => getTrackById(id)).filter(Boolean).slice(0, 6);
    const trendingTracks = TRENDING_IDS.map((id) => getTrackById(id)).filter(Boolean);
    const likedTracks = playlistMgr.getLikedTracks();
    const likedQueue = JSON.stringify(likedTracks.map((t) => t.id));

    const quickItems = [
      `<div class="quick-card" data-route="liked" tabindex="0">
        <div class="quick-card-liked" aria-hidden="true">♥</div>
        <div class="quick-card-title">Liked Songs</div>
        ${
          likedTracks.length
            ? `<button type="button" class="quick-card-play" data-play-track="${escapeHtml(likedTracks[0].id)}" data-queue="${escapeHtml(likedQueue)}" aria-label="Play Liked Songs">${ICONS.play}</button>`
            : ""
        }
      </div>`,
      ...CURATED_MIXES.slice(0, 2).map(
        (mix) => `
          <div class="quick-card" data-route="mix" data-param="${escapeHtml(mix.id)}" tabindex="0">
            <img src="${escapeHtml(mix.artwork)}" alt="" class="quick-card-img" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
            <div class="quick-card-title">${escapeHtml(mix.title)}</div>
            <button type="button" class="quick-card-play" data-play-track="${escapeHtml(mix.trackIds[0])}" data-queue="${escapeHtml(JSON.stringify(mix.trackIds))}" aria-label="Play ${escapeHtml(mix.title)}">${ICONS.play}</button>
          </div>
        `
      ),
      ...ALBUMS.slice(0, 3).map((alb) => {
        const tracks = getTracksByAlbum(alb.id);
        return `
          <div class="quick-card" data-route="album" data-param="${escapeHtml(alb.id)}" tabindex="0">
            <img src="${escapeHtml(alb.artwork)}" alt="" class="quick-card-img" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
            <div class="quick-card-title">${escapeHtml(alb.title)}</div>
            <button type="button" class="quick-card-play" data-play-track="${escapeHtml(tracks[0]?.id || "")}" data-queue="${escapeHtml(JSON.stringify(tracks.map((t) => t.id)))}" aria-label="Play ${escapeHtml(alb.title)}">${ICONS.play}</button>
          </div>
        `;
      }),
    ].join("");

    viewContainer.innerHTML = `
      <section class="greeting-header">
        <div>
          <h1 class="greeting-title">${getGreeting()}</h1>
          <p class="greeting-subtitle">Curated frequencies & original instrumentals ready to stream.</p>
        </div>
      </section>

      <section class="quick-grid" aria-label="Quick picks">
        ${quickItems}
      </section>

      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">Recently Played</h2>
        </div>
        <div class="card-grid">
          ${recentTracks.map((t) => renderTrackCard(t, recentIds)).join("")}
        </div>
      </section>

      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">Made For You</h2>
        </div>
        <div class="card-grid">
          ${CURATED_MIXES.map(renderMixCard).join("")}
        </div>
      </section>

      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">Popular Albums</h2>
          <button type="button" class="section-action-link" data-route="library">Browse All</button>
        </div>
        <div class="card-grid">
          ${ALBUMS.map(renderAlbumCard).join("")}
        </div>
      </section>

      <section class="content-section">
        <div class="section-header">
          <h2 class="section-title">Trending Tracks</h2>
        </div>
        ${renderTrackTable(trendingTracks, TRENDING_IDS)}
      </section>
    `;
  }

  function renderSearchView() {
    const { query, selectedGenre, tracks, albums, topTrack } = searchCtrl.getResults();
    const queueIds = tracks.map((t) => t.id);

    const genreChips = GENRES.map(
      (g) => `<button type="button" class="chip-btn ${selectedGenre === g ? "active" : ""}" data-search-genre="${escapeHtml(g)}">${escapeHtml(g)}</button>`
    ).join("");

    let resultsHtml = "";
    if (tracks.length === 0 && albums.length === 0) {
      resultsHtml = `
        <div class="empty-state">
          <div class="empty-state-icon" aria-hidden="true">♪</div>
          <h3>No results found for "${escapeHtml(query || selectedGenre)}"</h3>
          <p>Try searching for another song title, artist name, album, or reset your genre filter.</p>
          <button type="button" class="btn-secondary" id="empty-reset-search-btn">Reset Search & Filters</button>
        </div>
      `;
    } else {
      const topCard = topTrack
        ? `
          <div>
            <h2 class="section-title" style="margin-bottom:14px">Top Result</h2>
            <div class="top-result-card" data-track-card="${escapeHtml(topTrack.id)}" data-queue="${escapeHtml(JSON.stringify(queueIds))}">
              <img src="${escapeHtml(topTrack.artwork)}" alt="" class="top-result-img" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
              <div>
                <div class="top-result-title">${escapeHtml(topTrack.title)}</div>
                <div class="top-result-meta">
                  <span>${escapeHtml(topTrack.artist)}</span>
                  <span class="genre-tag">${escapeHtml(topTrack.genre)}</span>
                </div>
              </div>
              <button type="button" class="top-result-play" data-play-track="${escapeHtml(topTrack.id)}" data-queue="${escapeHtml(JSON.stringify(queueIds))}" aria-label="Play ${escapeHtml(topTrack.title)}">
                ${ICONS.play}
              </button>
            </div>
          </div>
        `
        : "";

      resultsHtml = `
        <div class="search-results-grid">
          ${topCard}
          <div>
            <h2 class="section-title" style="margin-bottom:14px">Songs (${tracks.length})</h2>
            ${renderTrackTable(tracks.slice(0, 8), queueIds)}
          </div>
        </div>

        ${
          albums.length > 0
            ? `<section class="content-section">
                <div class="section-header">
                  <h2 class="section-title">Albums (${albums.length})</h2>
                </div>
                <div class="card-grid">
                  ${albums.map(renderAlbumCard).join("")}
                </div>
              </section>`
            : ""
        }
      `;
    }

    viewContainer.innerHTML = `
      <section class="greeting-header">
        <div>
          <h1 class="greeting-title">Search</h1>
          <p class="greeting-subtitle">Find tracks, artists, albums, or filter by genre.</p>
        </div>
      </section>

      <div class="filter-chips" role="group" aria-label="Filter by genre">
        ${genreChips}
      </div>

      ${resultsHtml}
    `;

    document.getElementById("empty-reset-search-btn")?.addEventListener("click", () => {
      searchCtrl.setGenre("All");
      searchCtrl.setQuery("");
      renderSearchView();
    });
  }

  function renderLibraryView() {
    const playlists = playlistMgr.getPlaylists();
    const likedCount = playlistMgr.getLikedIds().length;

    const filterBtns = [
      { id: "all", label: "All" },
      { id: "playlists", label: "Playlists" },
      { id: "albums", label: "Albums" },
    ]
      .map(
        (f) =>
          `<button type="button" class="chip-btn ${libraryFilter === f.id ? "active" : ""}" data-lib-filter="${f.id}">${f.label}</button>`
      )
      .join("");

    const showPlaylists = libraryFilter === "all" || libraryFilter === "playlists";
    const showAlbums = libraryFilter === "all" || libraryFilter === "albums";

    const playlistCards = playlists
      .map((pl) => {
        const art = playlistMgr.getPlaylistArtwork(pl);
        const firstId = pl.trackIds[0] || "";
        return `
          <article class="music-card" data-route="playlist" data-param="${escapeHtml(pl.id)}" tabindex="0">
            <div class="card-media">
              <img src="${escapeHtml(art)}" alt="${escapeHtml(pl.name)} cover" onerror="this.src='${FALLBACK_ARTWORK}'" />
              ${
                firstId
                  ? `<button type="button" class="card-play-btn" data-play-track="${escapeHtml(firstId)}" data-queue="${escapeHtml(JSON.stringify(pl.trackIds))}" aria-label="Play ${escapeHtml(pl.name)}">${ICONS.play}</button>`
                  : ""
              }
            </div>
            <div class="card-body">
              <div class="card-title">${escapeHtml(pl.name)}</div>
              <div class="card-subtitle">${pl.trackIds.length} ${pl.trackIds.length === 1 ? "track" : "tracks"}</div>
            </div>
          </article>
        `;
      })
      .join("");

    viewContainer.innerHTML = `
      <section class="greeting-header">
        <div>
          <h1 class="greeting-title">Your Library</h1>
          <p class="greeting-subtitle">Your saved playlists, liked tracks, and albums.</p>
        </div>
        <button type="button" class="btn-primary" id="library-create-btn">+ Create Playlist</button>
      </section>

      <div class="filter-chips">
        ${filterBtns}
      </div>

      ${
        showPlaylists
          ? `<section class="content-section">
              <div class="section-header">
                <h2 class="section-title">Playlists</h2>
              </div>
              <div class="card-grid">
                <article class="music-card" data-route="liked" tabindex="0">
                  <div class="card-media hero-artwork-liked" style="font-size:3rem">♥</div>
                  <div class="card-body">
                    <div class="card-title">Liked Songs</div>
                    <div class="card-subtitle">${likedCount} ${likedCount === 1 ? "song" : "songs"}</div>
                  </div>
                </article>
                ${playlistCards}
              </div>
            </section>`
          : ""
      }

      ${
        showAlbums
          ? `<section class="content-section">
              <div class="section-header">
                <h2 class="section-title">Albums</h2>
              </div>
              <div class="card-grid">
                ${ALBUMS.map(renderAlbumCard).join("")}
              </div>
            </section>`
          : ""
      }
    `;

    document.getElementById("library-create-btn")?.addEventListener("click", () => {
      playlistMgr.openCreateModal();
    });
  }

  function playOrToggleCollection(tracks, queueIds) {
    if (!tracks.length) return;
    const { currentTrackId, isPlaying } = player.getState();
    if (queueIds.includes(currentTrackId) && isPlaying) {
      player.togglePlayPause();
    } else if (queueIds.includes(currentTrackId) && !isPlaying) {
      player.togglePlayPause();
    } else {
      player.playOrToggle(tracks[0].id, queueIds);
    }
  }

  function renderLikedView() {
    const tracks = playlistMgr.getLikedTracks();
    const queueIds = tracks.map((t) => t.id);
    const totalSeconds = tracks.reduce((sum, t) => sum + (t.duration || 0), 0);

    viewContainer.innerHTML = `
      <section class="collection-hero liked-hero">
        <div class="hero-artwork hero-artwork-liked" aria-hidden="true">♥</div>
        <div class="hero-info">
          <div class="hero-type">Playlist</div>
          <h1 class="hero-title">Liked Songs</h1>
          <div class="hero-stats">
            <strong>PulseWave Listener</strong>
            <span>•</span>
            <span>${tracks.length} ${tracks.length === 1 ? "song" : "songs"}</span>
            <span>•</span>
            <span>${formatTime(totalSeconds)} total</span>
          </div>
        </div>
      </section>

      <div class="collection-actions">
        <button type="button" class="btn-play-large" id="play-collection-btn" data-collection-queue="${escapeHtml(JSON.stringify(queueIds))}" ${tracks.length === 0 ? "disabled" : ""} aria-label="Play Liked Songs">
          ${ICONS.play}
        </button>
      </div>

      ${
        tracks.length > 0
          ? renderTrackTable(tracks, queueIds)
          : `<div class="empty-state">
              <div class="empty-state-icon" aria-hidden="true">♥</div>
              <h3>Songs you like will appear here</h3>
              <p>Click the heart icon on any track to save it to your Liked Songs collection.</p>
              <button type="button" class="btn-primary" data-route="search">Discover Music</button>
            </div>`
      }
    `;

    document.getElementById("play-collection-btn")?.addEventListener("click", () => {
      playOrToggleCollection(tracks, queueIds);
    });
  }

  function renderPlaylistView(playlistId) {
    const pl = playlistMgr.getPlaylistById(playlistId);
    if (!pl) {
      viewContainer.innerHTML = `
        <div class="empty-state">
          <h3>Playlist not found</h3>
          <p>This playlist may have been deleted.</p>
          <button type="button" class="btn-primary" data-route="library">Back to Library</button>
        </div>
      `;
      return;
    }

    const tracks = pl.trackIds.map((id) => getTrackById(id)).filter(Boolean);
    const queueIds = tracks.map((t) => t.id);
    const totalDuration = playlistMgr.getPlaylistTotalDuration(pl);
    const artwork = playlistMgr.getPlaylistArtwork(pl);
    const suggestions = playlistMgr.getSuggestedTracksForPlaylist(pl.id);

    viewContainer.innerHTML = `
      <section class="collection-hero">
        <img src="${escapeHtml(artwork)}" alt="${escapeHtml(pl.name)} cover" class="hero-artwork" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
        <div class="hero-info">
          <div class="hero-type">Playlist</div>
          <h1 class="hero-title">${escapeHtml(pl.name)}</h1>
          ${pl.description ? `<p class="hero-desc">${escapeHtml(pl.description)}</p>` : ""}
          <div class="hero-stats">
            <strong>${tracks.length} ${tracks.length === 1 ? "track" : "tracks"}</strong>
            <span>•</span>
            <span>${formatTime(totalDuration)} total</span>
          </div>
        </div>
      </section>

      <div class="collection-actions">
        <button type="button" class="btn-play-large" id="play-collection-btn" data-collection-queue="${escapeHtml(JSON.stringify(queueIds))}" ${tracks.length === 0 ? "disabled" : ""} aria-label="Play ${escapeHtml(pl.name)}">
          ${ICONS.play}
        </button>
        <button type="button" class="btn-secondary" id="rename-playlist-btn">Rename / Edit</button>
        <button type="button" class="btn-secondary" id="delete-playlist-btn" style="color:var(--danger);border-color:rgba(241,94,108,0.4)">Delete Playlist</button>
      </div>

      ${
        tracks.length > 0
          ? renderTrackTable(tracks, queueIds, { playlistId: pl.id })
          : `<div class="empty-state" style="margin-bottom:28px">
              <div class="empty-state-icon" aria-hidden="true">♫</div>
              <h3>This playlist is empty</h3>
              <p>Add tracks from the suggestions below or browse the library.</p>
            </div>`
      }

      ${
        suggestions.length > 0
          ? `<section class="content-section" style="margin-top:28px">
              <div class="section-header">
                <h2 class="section-title">Recommended Tracks to Add</h2>
              </div>
              <div class="track-table">
                ${suggestions
                  .map(
                    (t, idx) => `
                  <div class="track-row" data-track-row="${escapeHtml(t.id)}" data-queue="${escapeHtml(JSON.stringify(suggestions.map((s) => s.id)))}">
                    <div class="track-index-cell"><span class="track-num">${idx + 1}</span><span class="track-row-play-icon">${ICONS.play}</span></div>
                    <div class="track-main-cell">
                      <img src="${escapeHtml(t.artwork)}" alt="" class="track-thumb" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
                      <div class="track-text">
                        <div class="track-name">${escapeHtml(t.title)}</div>
                        <div class="track-artist">${escapeHtml(t.artist)}</div>
                      </div>
                    </div>
                    <div class="track-album-cell">${escapeHtml(t.album)}</div>
                    <div class="track-actions-cell">
                      <button type="button" class="btn-small-primary" data-quick-add-playlist="${escapeHtml(pl.id)}" data-track-id="${escapeHtml(t.id)}">+ Add</button>
                    </div>
                    <div class="track-duration-cell">${formatTime(t.duration)}</div>
                  </div>
                `
                  )
                  .join("")}
              </div>
            </section>`
          : ""
      }
    `;

    document.getElementById("play-collection-btn")?.addEventListener("click", () => {
      playOrToggleCollection(tracks, queueIds);
    });
    document.getElementById("rename-playlist-btn")?.addEventListener("click", () => {
      playlistMgr.openRenameModal(pl.id);
    });
    document.getElementById("delete-playlist-btn")?.addEventListener("click", () => {
      playlistMgr.openDeleteConfirm(pl.id);
    });
  }

  function renderAlbumView(albumId) {
    const album = getAlbumById(albumId);
    if (!album) {
      renderHomeView();
      return;
    }
    const tracks = getTracksByAlbum(album.id);
    const queueIds = tracks.map((t) => t.id);
    const totalDuration = tracks.reduce((sum, t) => sum + t.duration, 0);

    viewContainer.innerHTML = `
      <section class="collection-hero">
        <img src="${escapeHtml(album.artwork)}" alt="${escapeHtml(album.title)} cover" class="hero-artwork" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
        <div class="hero-info">
          <div class="hero-type">Album • ${escapeHtml(album.genre)}</div>
          <h1 class="hero-title">${escapeHtml(album.title)}</h1>
          <div class="hero-stats">
            <strong>${escapeHtml(album.artist)}</strong>
            <span>•</span>
            <span>${album.year}</span>
            <span>•</span>
            <span>${tracks.length} tracks, ${formatTime(totalDuration)}</span>
          </div>
        </div>
      </section>

      <div class="collection-actions">
        <button type="button" class="btn-play-large" id="play-collection-btn" data-collection-queue="${escapeHtml(JSON.stringify(queueIds))}" aria-label="Play ${escapeHtml(album.title)}">
          ${ICONS.play}
        </button>
      </div>

      ${renderTrackTable(tracks, queueIds)}
    `;

    document.getElementById("play-collection-btn")?.addEventListener("click", () => {
      playOrToggleCollection(tracks, queueIds);
    });
  }

  function renderMixView(mixId) {
    const mix = CURATED_MIXES.find((m) => m.id === mixId);
    if (!mix) {
      renderHomeView();
      return;
    }
    const tracks = mix.trackIds.map((id) => getTrackById(id)).filter(Boolean);
    const totalDuration = tracks.reduce((sum, t) => sum + t.duration, 0);

    viewContainer.innerHTML = `
      <section class="collection-hero">
        <img src="${escapeHtml(mix.artwork)}" alt="${escapeHtml(mix.title)} cover" class="hero-artwork" onerror="this.onerror=null;this.src='${FALLBACK_ARTWORK}'" />
        <div class="hero-info">
          <div class="hero-type">Curated Mix</div>
          <h1 class="hero-title">${escapeHtml(mix.title)}</h1>
          <p class="hero-desc">${escapeHtml(mix.description)}</p>
          <div class="hero-stats">
            <strong>PulseWave Editors</strong>
            <span>•</span>
            <span>${tracks.length} tracks, ${formatTime(totalDuration)}</span>
          </div>
        </div>
      </section>

      <div class="collection-actions">
        <button type="button" class="btn-play-large" id="play-collection-btn" data-collection-queue="${escapeHtml(JSON.stringify(mix.trackIds))}" aria-label="Play ${escapeHtml(mix.title)}">
          ${ICONS.play}
        </button>
      </div>

      ${renderTrackTable(tracks, mix.trackIds)}
    `;

    document.getElementById("play-collection-btn")?.addEventListener("click", () => {
      playOrToggleCollection(tracks, mix.trackIds);
    });
  }

  function renderView(route) {
    switch (route.view) {
      case "search":
        renderSearchView();
        break;
      case "library":
        renderLibraryView();
        break;
      case "liked":
        renderLikedView();
        break;
      case "playlist":
        renderPlaylistView(route.param);
        break;
      case "album":
        renderAlbumView(route.param);
        break;
      case "mix":
        renderMixView(route.param);
        break;
      case "home":
      default:
        renderHomeView();
        break;
    }
    syncPlayingIndicators();
  }

  function renderCurrentView() {
    renderView(navigator.getCurrentRoute());
  }

  function syncPlayingIndicators() {
    const { currentTrackId, isPlaying } = player.getState();

    document.querySelectorAll("[data-track-row]").forEach((row) => {
      const active = row.dataset.trackRow === currentTrackId;
      row.classList.toggle("is-playing", active);
      const iconHost = row.querySelector(".track-row-play-icon");
      if (iconHost) {
        iconHost.innerHTML =
          active && isPlaying
            ? `<span class="eq-bars"><span></span><span></span><span></span></span>`
            : ICONS.play;
      }
    });

    document.querySelectorAll("[data-track-card]").forEach((card) => {
      const active = card.dataset.trackCard === currentTrackId;
      card.classList.toggle("is-playing", active);
      const btn = card.querySelector(".card-play-btn, .top-result-play");
      if (btn) {
        btn.innerHTML = active && isPlaying ? ICONS.pause : ICONS.play;
      }
    });

    document.querySelectorAll("[data-play-track]").forEach((btn) => {
      const active = btn.dataset.playTrack === currentTrackId;
      btn.innerHTML = active && isPlaying ? ICONS.pause : ICONS.play;
    });

    const collectionPlayBtn = document.getElementById("play-collection-btn");
    if (collectionPlayBtn && collectionPlayBtn.dataset.collectionQueue) {
      try {
        const ids = JSON.parse(collectionPlayBtn.dataset.collectionQueue);
        const activeInCollection = Array.isArray(ids) && ids.includes(currentTrackId);
        collectionPlayBtn.innerHTML = activeInCollection && isPlaying ? ICONS.pause : ICONS.play;
      } catch {
        // ignore
      }
    }
  }

  // Global Event Delegation
  document.addEventListener("click", (e) => {
    const quickAddBtn = e.target.closest("[data-quick-add-playlist]");
    if (quickAddBtn) {
      e.stopPropagation();
      playlistMgr.addTrackToPlaylist(quickAddBtn.dataset.quickAddPlaylist, quickAddBtn.dataset.trackId);
      return;
    }

    const removeBtn = e.target.closest("[data-remove-from-playlist]");
    if (removeBtn) {
      e.stopPropagation();
      playlistMgr.removeTrackFromPlaylist(removeBtn.dataset.removeFromPlaylist, removeBtn.dataset.trackId);
      return;
    }

    const likeBtn = e.target.closest("[data-like-track]");
    if (likeBtn) {
      e.stopPropagation();
      playlistMgr.toggleLike(likeBtn.dataset.likeTrack);
      return;
    }

    const addBtn = e.target.closest("[data-add-track]");
    if (addBtn) {
      e.stopPropagation();
      playlistMgr.openAddToPlaylistModal(addBtn.dataset.addTrack);
      return;
    }

    const playBtn = e.target.closest("[data-play-track]");
    if (playBtn) {
      e.stopPropagation();
      const trackId = playBtn.dataset.playTrack;
      let queueIds = null;
      try {
        queueIds = JSON.parse(playBtn.dataset.queue || "null");
      } catch {
        queueIds = null;
      }
      if (trackId) player.playOrToggle(trackId, queueIds);
      return;
    }

    const genreBtn = e.target.closest("[data-search-genre]");
    if (genreBtn) {
      searchCtrl.setGenre(genreBtn.dataset.searchGenre);
      return;
    }

    const libFilterBtn = e.target.closest("[data-lib-filter]");
    if (libFilterBtn) {
      libraryFilter = libFilterBtn.dataset.libFilter;
      renderLibraryView();
      return;
    }

    const routeEl = e.target.closest("[data-route]");
    if (routeEl) {
      e.preventDefault();
      navigator.navigate(routeEl.dataset.route, routeEl.dataset.param || null);
      if (routeEl.dataset.route === "search") {
        document.getElementById("global-search-input")?.focus();
      }
      return;
    }

    const trackRow = e.target.closest("[data-track-row]");
    if (trackRow) {
      let queueIds = null;
      try {
        queueIds = JSON.parse(trackRow.dataset.queue || "null");
      } catch {
        queueIds = null;
      }
      player.playOrToggle(trackRow.dataset.trackRow, queueIds);
      return;
    }

    const trackCard = e.target.closest("[data-track-card]");
    if (trackCard) {
      let queueIds = null;
      try {
        queueIds = JSON.parse(trackCard.dataset.queue || "null");
      } catch {
        queueIds = null;
      }
      player.playOrToggle(trackCard.dataset.trackCard, queueIds);
    }
  });

  // Keyboard Accessibility for Cards/Rows + Global Shortcuts
  document.addEventListener("keydown", (e) => {
    const tag = e.target.tagName;
    const isTyping = tag === "INPUT" || tag === "TEXTAREA" || e.target.isContentEditable;

    if (e.key === "Enter" && !isTyping) {
      const cardOrRow = e.target.closest("[data-track-row], [data-track-card], [data-route]");
      if (cardOrRow && cardOrRow.tagName !== "BUTTON" && cardOrRow.tagName !== "A") {
        e.preventDefault();
        cardOrRow.click();
        return;
      }
    }

    if (isTyping) return;

    if (e.code === "Space" && tag !== "BUTTON") {
      e.preventDefault();
      player.togglePlayPause();
    } else if (e.key.toLowerCase() === "m") {
      player.toggleMute();
    }
  });

  // Initial Boot
  player.init();
  renderSidebarLibrary();
  player.syncLikedButton(playlistMgr.getLikedIds());
  navigator.init();
});
