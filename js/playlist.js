import { FALLBACK_ARTWORK, TRACKS, getTrackById } from "./data.js";
import { storage } from "./storage.js";

export function createPlaylistManager({ onUpdate, onNavigate, onToast }) {
  let playlists = storage.getPlaylists();
  let likedIds = storage.getLikedIds();

  // Modal Elements
  const playlistModal = document.getElementById("playlist-modal");
  const playlistForm = document.getElementById("playlist-form");
  const playlistModalTitle = document.getElementById("playlist-modal-title");
  const playlistNameInput = document.getElementById("playlist-name-input");
  const playlistDescInput = document.getElementById("playlist-desc-input");
  const playlistSubmitBtn = document.getElementById("playlist-submit-btn");

  const confirmModal = document.getElementById("confirm-modal");
  const confirmModalTitle = document.getElementById("confirm-modal-title");
  const confirmModalMsg = document.getElementById("confirm-modal-message");
  const confirmModalAction = document.getElementById("confirm-modal-action");

  const addModal = document.getElementById("add-to-playlist-modal");
  const addTrackLabel = document.getElementById("add-playlist-track-label");
  const addPlaylistList = document.getElementById("add-playlist-list");
  const addNewPlaylistBtn = document.getElementById("add-modal-new-playlist-btn");

  let editingPlaylistId = null;
  let pendingAddTrackId = null;
  let pendingConfirmCallback = null;

  function openModal(modal) {
    modal.hidden = false;
  }

  function closeModal(modal) {
    modal.hidden = true;
  }

  function closeAllModals() {
    closeModal(playlistModal);
    closeModal(confirmModal);
    closeModal(addModal);
  }

  function getPlaylistArtwork(playlist) {
    if (playlist.trackIds.length > 0) {
      const firstTrack = getTrackById(playlist.trackIds[0]);
      if (firstTrack?.artwork) return firstTrack.artwork;
    }
    return FALLBACK_ARTWORK;
  }

  function getPlaylistTotalDuration(playlist) {
    return playlist.trackIds.reduce((sum, id) => {
      const t = getTrackById(id);
      return sum + (t ? t.duration : 0);
    }, 0);
  }

  function createPlaylist(name, description = "") {
    const cleanName = name.trim();
    if (!cleanName) return null;
    const id = `pl-${Date.now().toString(36)}`;
    const newPlaylist = {
      id,
      name: cleanName,
      description: description.trim(),
      trackIds: [],
    };
    playlists.push(newPlaylist);
    storage.savePlaylists(playlists);

    if (pendingAddTrackId) {
      newPlaylist.trackIds.push(pendingAddTrackId);
      storage.savePlaylists(playlists);
      const track = getTrackById(pendingAddTrackId);
      onToast?.(`Created "${cleanName}" and added "${track?.title || "track"}"`, "success");
      pendingAddTrackId = null;
    } else {
      onToast?.(`Playlist "${cleanName}" created`, "success");
    }

    onUpdate?.();
    return newPlaylist;
  }

  function renamePlaylist(id, name, description = "") {
    const cleanName = name.trim();
    if (!cleanName) return;
    playlists = playlists.map((pl) =>
      pl.id === id ? { ...pl, name: cleanName, description: description.trim() } : pl
    );
    storage.savePlaylists(playlists);
    onToast?.(`Updated playlist "${cleanName}"`, "success");
    onUpdate?.();
  }

  function deletePlaylist(id) {
    const target = playlists.find((pl) => pl.id === id);
    playlists = playlists.filter((pl) => pl.id !== id);
    storage.savePlaylists(playlists);
    onToast?.(`Deleted playlist "${target ? target.name : ""}"`);
    onUpdate?.();
    onNavigate?.("library");
  }

  function addTrackToPlaylist(playlistId, trackId) {
    const pl = playlists.find((p) => p.id === playlistId);
    if (!pl) return false;
    if (pl.trackIds.includes(trackId)) {
      onToast?.(`Already in "${pl.name}"`);
      return false;
    }
    pl.trackIds.push(trackId);
    storage.savePlaylists(playlists);
    const track = getTrackById(trackId);
    onToast?.(`Added "${track?.title || "track"}" to "${pl.name}"`, "success");
    onUpdate?.();
    return true;
  }

  function removeTrackFromPlaylist(playlistId, trackId) {
    const pl = playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    pl.trackIds = pl.trackIds.filter((id) => id !== trackId);
    storage.savePlaylists(playlists);
    const track = getTrackById(trackId);
    onToast?.(`Removed "${track?.title || "track"}" from "${pl.name}"`);
    onUpdate?.();
  }

  function toggleLike(trackId) {
    const isLiked = likedIds.includes(trackId);
    if (isLiked) {
      likedIds = likedIds.filter((id) => id !== trackId);
    } else {
      likedIds = [trackId, ...likedIds];
    }
    storage.saveLikedIds(likedIds);
    const track = getTrackById(trackId);
    onToast?.(
      isLiked
        ? `Removed "${track?.title || "song"}" from Liked Songs`
        : `Added "${track?.title || "song"}" to Liked Songs`,
      isLiked ? "default" : "success"
    );
    onUpdate?.();
    return !isLiked;
  }

  function openCreateModal() {
    editingPlaylistId = null;
    playlistModalTitle.textContent = "Create Playlist";
    playlistSubmitBtn.textContent = "Create";
    playlistNameInput.value = "";
    playlistDescInput.value = "";
    openModal(playlistModal);
    setTimeout(() => playlistNameInput.focus(), 30);
  }

  function openRenameModal(playlistId) {
    const pl = playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    editingPlaylistId = pl.id;
    playlistModalTitle.textContent = "Edit Playlist Details";
    playlistSubmitBtn.textContent = "Save Changes";
    playlistNameInput.value = pl.name;
    playlistDescInput.value = pl.description || "";
    openModal(playlistModal);
    setTimeout(() => playlistNameInput.focus(), 30);
  }

  function openDeleteConfirm(playlistId) {
    const pl = playlists.find((p) => p.id === playlistId);
    if (!pl) return;
    confirmModalTitle.textContent = `Delete "${pl.name}"?`;
    confirmModalMsg.textContent = `This will remove "${pl.name}" and its ${pl.trackIds.length} track(s) from Your Library.`;
    pendingConfirmCallback = () => deletePlaylist(pl.id);
    openModal(confirmModal);
  }

  function renderAddToPlaylistRows() {
    addPlaylistList.innerHTML = "";
    if (playlists.length === 0) {
      const empty = document.createElement("p");
      empty.className = "muted";
      empty.textContent = "No playlists yet. Create one below!";
      addPlaylistList.appendChild(empty);
      return;
    }

    playlists.forEach((pl) => {
      const alreadyIn = pl.trackIds.includes(pendingAddTrackId);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "add-playlist-row";

      const titleSpan = document.createElement("span");
      titleSpan.textContent = pl.name;

      const statusSpan = document.createElement("span");
      statusSpan.className = "add-playlist-status";
      statusSpan.textContent = alreadyIn ? "Added ✓" : "+ Add";

      btn.append(titleSpan, statusSpan);
      btn.addEventListener("click", () => {
        if (alreadyIn) {
          removeTrackFromPlaylist(pl.id, pendingAddTrackId);
        } else {
          addTrackToPlaylist(pl.id, pendingAddTrackId);
        }
        renderAddToPlaylistRows();
      });
      addPlaylistList.appendChild(btn);
    });
  }

  function openAddToPlaylistModal(trackId) {
    const track = getTrackById(trackId);
    if (!track) return;
    pendingAddTrackId = trackId;
    addTrackLabel.textContent = `${track.title} — ${track.artist}`;
    renderAddToPlaylistRows();
    openModal(addModal);
  }

  // Modal Form & Close Events
  playlistForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = playlistNameInput.value.trim();
    if (!name) return;
    const desc = playlistDescInput.value;

    if (editingPlaylistId) {
      renamePlaylist(editingPlaylistId, name, desc);
      closeModal(playlistModal);
    } else {
      const created = createPlaylist(name, desc);
      closeModal(playlistModal);
      if (created) {
        onNavigate?.("playlist", created.id);
      }
    }
  });

  confirmModalAction.addEventListener("click", () => {
    const cb = pendingConfirmCallback;
    pendingConfirmCallback = null;
    closeModal(confirmModal);
    cb?.();
  });

  addNewPlaylistBtn.addEventListener("click", () => {
    closeModal(addModal);
    openCreateModal();
  });

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.closeModal);
      if (target) closeModal(target);
      if (btn.dataset.closeModal === "add-to-playlist-modal") {
        pendingAddTrackId = null;
      }
    });
  });

  [playlistModal, confirmModal, addModal].forEach((overlay) => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        closeModal(overlay);
      }
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  return {
    getPlaylists: () => playlists,
    getPlaylistById: (id) => playlists.find((p) => p.id === id) || null,
    getPlaylistArtwork,
    getPlaylistTotalDuration,
    getLikedIds: () => likedIds,
    getLikedTracks: () => likedIds.map((id) => getTrackById(id)).filter(Boolean),
    isLiked: (trackId) => likedIds.includes(trackId),
    toggleLike,
    createPlaylist,
    renamePlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    openCreateModal,
    openRenameModal,
    openDeleteConfirm,
    openAddToPlaylistModal,
    getSuggestedTracksForPlaylist: (playlistId) => {
      const pl = playlists.find((p) => p.id === playlistId);
      const existing = new Set(pl ? pl.trackIds : []);
      return TRACKS.filter((t) => !existing.has(t.id)).slice(0, 6);
    },
  };
}
