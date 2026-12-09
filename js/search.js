import { ALBUMS, TRACKS } from "./data.js";

export function createSearchController({ inputEl, clearBtn, onSearchChange, onFocusNavigate }) {
  let query = "";
  let selectedGenre = "All";

  function syncClearButton() {
    if (clearBtn) {
      clearBtn.hidden = query.trim().length === 0;
    }
  }

  function setQuery(nextQuery, triggerCallback = true) {
    query = nextQuery;
    if (inputEl && inputEl.value !== nextQuery) {
      inputEl.value = nextQuery;
    }
    syncClearButton();
    if (triggerCallback) {
      onSearchChange({ query, selectedGenre });
    }
  }

  function setGenre(genre) {
    selectedGenre = genre;
    onSearchChange({ query, selectedGenre });
  }

  function getResults() {
    const q = query.trim().toLowerCase();

    const filteredTracks = TRACKS.filter((track) => {
      const matchesGenre = selectedGenre === "All" || track.genre === selectedGenre;
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        track.title.toLowerCase().includes(q) ||
        track.artist.toLowerCase().includes(q) ||
        track.album.toLowerCase().includes(q) ||
        track.genre.toLowerCase().includes(q) ||
        track.category.toLowerCase().includes(q)
      );
    });

    const filteredAlbums = ALBUMS.filter((album) => {
      const matchesGenre = selectedGenre === "All" || album.genre === selectedGenre;
      if (!matchesGenre) return false;
      if (!q) return true;
      return (
        album.title.toLowerCase().includes(q) ||
        album.artist.toLowerCase().includes(q) ||
        album.genre.toLowerCase().includes(q)
      );
    });

    return {
      query: q,
      selectedGenre,
      tracks: filteredTracks,
      albums: filteredAlbums,
      topTrack: filteredTracks[0] || null,
    };
  }

  if (inputEl) {
    inputEl.addEventListener("input", (e) => {
      query = e.target.value;
      syncClearButton();
      onFocusNavigate?.();
      onSearchChange({ query, selectedGenre });
    });

    inputEl.addEventListener("focus", () => {
      onFocusNavigate?.();
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        query = inputEl.value;
        syncClearButton();
        onFocusNavigate?.();
        onSearchChange({ query, selectedGenre });
      }
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      setQuery("");
      inputEl?.focus();
    });
  }

  return {
    setQuery,
    setGenre,
    getQuery: () => query,
    getSelectedGenre: () => selectedGenre,
    getResults,
  };
}
