import { FALLBACK_ARTWORK, TRACKS, formatTime, getTrackById } from "./data.js";
import { storage } from "./storage.js";

export function createPlayer({ onStateChange, onTrackPlay, onError, onLikeToggle, onAddToPlaylist, onTitleClick }) {
  const audio = new Audio();
  audio.preload = "metadata";

  const prefs = storage.getPrefs();
  let queue = TRACKS.map((t) => t.id);
  let currentTrackId = getTrackById(prefs.lastTrackId) ? prefs.lastTrackId : TRACKS[0].id;
  let isPlaying = false;
  let isLoading = false;
  let isSeeking = false;
  let shuffle = Boolean(prefs.shuffle);
  let repeatMode = ["off", "all", "one"].includes(prefs.repeatMode) ? prefs.repeatMode : "off";
  let volume = typeof prefs.volume === "number" ? Math.min(1, Math.max(0, prefs.volume)) : 0.8;
  let muted = Boolean(prefs.muted);
  let lastNonZeroVolume = volume > 0 ? volume : 0.8;
  let shuffledHistory = [];

  // DOM Elements
  const elCover = document.getElementById("player-cover");
  const elTitle = document.getElementById("player-title");
  const elArtist = document.getElementById("player-artist");
  const elLikeBtn = document.getElementById("player-like-btn");
  const elAddBtn = document.getElementById("player-add-playlist-btn");
  const elPlayPause = document.getElementById("btn-play-pause");
  const elIconPlay = elPlayPause.querySelector(".icon-play");
  const elIconPause = elPlayPause.querySelector(".icon-pause");
  const elSpinner = elPlayPause.querySelector(".btn-spinner");
  const elPrev = document.getElementById("btn-prev");
  const elNext = document.getElementById("btn-next");
  const elShuffle = document.getElementById("btn-shuffle");
  const elRepeat = document.getElementById("btn-repeat");
  const elSeek = document.getElementById("seek-bar");
  const elCurrentTime = document.getElementById("player-current-time");
  const elDuration = document.getElementById("player-duration");
  const elMute = document.getElementById("btn-mute");
  const elVolHigh = elMute.querySelector(".vol-icon-high");
  const elVolMuted = elMute.querySelector(".vol-icon-muted");
  const elVolume = document.getElementById("volume-bar");
  const elErrorBanner = document.getElementById("playback-error-banner");
  const elErrorMsg = document.getElementById("playback-error-message");
  const elErrorNext = document.getElementById("error-next-btn");
  const elErrorDismiss = document.getElementById("error-dismiss-btn");

  function updateRangeFill(inputEl, percent) {
    const clamped = Math.min(100, Math.max(0, percent));
    inputEl.style.setProperty("--val", `${clamped}%`);
  }

  function applyAudioVolume() {
    audio.volume = muted ? 0 : volume;
    audio.muted = muted;
    const displayPct = muted ? 0 : Math.round(volume * 100);
    elVolume.value = String(displayPct);
    updateRangeFill(elVolume, displayPct);
    elVolHigh.hidden = muted || volume === 0;
    elVolMuted.hidden = !(muted || volume === 0);
    elMute.setAttribute("data-tooltip", muted ? "Unmute (M)" : "Mute (M)");
  }

  function updateControlButtons() {
    elIconPlay.hidden = isPlaying || isLoading;
    elIconPause.hidden = !isPlaying || isLoading;
    elSpinner.hidden = !isLoading;
    elPlayPause.setAttribute("aria-label", isPlaying ? "Pause" : "Play");
    elPlayPause.setAttribute("data-tooltip", isPlaying ? "Pause (Space)" : "Play (Space)");

    elShuffle.classList.toggle("active", shuffle);
    elShuffle.setAttribute("aria-pressed", String(shuffle));
    elShuffle.setAttribute("data-tooltip", shuffle ? "Disable shuffle" : "Enable shuffle");

    elRepeat.dataset.repeat = repeatMode;
    elRepeat.classList.toggle("active", repeatMode !== "off");
    const repeatLabels = {
      off: "Enable repeat",
      all: "Repeat playlist (click for repeat one)",
      one: "Disable repeat",
    };
    elRepeat.setAttribute("data-tooltip", repeatLabels[repeatMode]);
  }

  function updateTrackMetadataUI(track) {
    if (!track) return;
    elCover.src = track.artwork || FALLBACK_ARTWORK;
    elCover.alt = `${track.title} album artwork`;
    elCover.onerror = () => {
      elCover.onerror = null;
      elCover.src = FALLBACK_ARTWORK;
    };
    elTitle.textContent = track.title;
    elArtist.textContent = `${track.artist} • ${track.album}`;
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.duration || 0;
    elDuration.textContent = formatTime(dur);

    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: track.title,
          artist: track.artist,
          album: track.album,
        });
      } catch {
        // Ignore MediaSession errors in restricted contexts
      }
    }
  }

  function hideErrorBanner() {
    elErrorBanner.hidden = true;
  }

  function showErrorBanner(message) {
    elErrorMsg.textContent = message;
    elErrorBanner.hidden = false;
  }

  function loadTrack(trackId, autoPlay = true) {
    const track = getTrackById(trackId);
    if (!track) return;

    hideErrorBanner();
    currentTrackId = track.id;
    storage.savePrefs({ lastTrackId: currentTrackId });

    updateTrackMetadataUI(track);
    elCurrentTime.textContent = "0:00";
    elSeek.value = "0";
    updateRangeFill(elSeek, 0);

    audio.src = track.audioUrl;
    audio.load();

    if (autoPlay) {
      isLoading = true;
      updateControlButtons();
      audio
        .play()
        .then(() => {
          isLoading = false;
          isPlaying = true;
          storage.pushRecentlyPlayed(track.id);
          updateControlButtons();
          onTrackPlay?.(track);
          onStateChange?.();
        })
        .catch((err) => {
          isLoading = false;
          isPlaying = false;
          updateControlButtons();
          if (err && err.name === "NotAllowedError") {
            onError?.("Click Play to start audio playback.");
          } else {
            const msg = `Could not play "${track.title}". Audio source may be unavailable.`;
            showErrorBanner(msg);
            onError?.(msg);
          }
          onStateChange?.();
        });
    } else {
      isPlaying = false;
      isLoading = false;
      updateControlButtons();
      onStateChange?.();
    }
  }

  function playOrToggle(trackId, nextQueue = null) {
    if (Array.isArray(nextQueue) && nextQueue.length > 0) {
      queue = [...nextQueue];
    }
    if (!queue.includes(trackId)) {
      queue.unshift(trackId);
    }

    if (trackId === currentTrackId && audio.src) {
      togglePlayPause();
      return;
    }

    loadTrack(trackId, true);
  }

  function togglePlayPause() {
    if (!currentTrackId) return;
    if (!audio.src) {
      loadTrack(currentTrackId, true);
      return;
    }

    if (audio.paused) {
      hideErrorBanner();
      isLoading = true;
      updateControlButtons();
      audio
        .play()
        .then(() => {
          isLoading = false;
          isPlaying = true;
          storage.pushRecentlyPlayed(currentTrackId);
          updateControlButtons();
          onTrackPlay?.(getTrackById(currentTrackId));
          onStateChange?.();
        })
        .catch(() => {
          isLoading = false;
          isPlaying = false;
          updateControlButtons();
          const track = getTrackById(currentTrackId);
          const msg = `Playback failed for "${track ? track.title : "track"}". Try skipping to the next track.`;
          showErrorBanner(msg);
          onError?.(msg);
          onStateChange?.();
        });
    } else {
      audio.pause();
      isPlaying = false;
      isLoading = false;
      updateControlButtons();
      onStateChange?.();
    }
  }

  function getNextTrackId(allowWrap = true) {
    if (!queue.length) return null;
    if (shuffle && queue.length > 1) {
      const candidates = queue.filter((id) => id !== currentTrackId && !shuffledHistory.includes(id));
      const pool = candidates.length ? candidates : queue.filter((id) => id !== currentTrackId);
      if (candidates.length === 0) shuffledHistory = [];
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      shuffledHistory.push(currentTrackId);
      return chosen;
    }

    const idx = queue.indexOf(currentTrackId);
    if (idx === -1) return queue[0];
    if (idx + 1 < queue.length) return queue[idx + 1];
    return allowWrap ? queue[0] : null;
  }

  function nextTrack(fromEnded = false) {
    if (!queue.length) return;
    if (fromEnded && repeatMode === "one") {
      audio.currentTime = 0;
      audio.play().catch(() => {});
      return;
    }

    const allowWrap = !fromEnded || repeatMode === "all" || shuffle;
    const nextId = getNextTrackId(allowWrap);
    if (!nextId) {
      isPlaying = false;
      updateControlButtons();
      onStateChange?.();
      return;
    }
    loadTrack(nextId, true);
  }

  function previousTrack() {
    if (!queue.length) return;
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    if (shuffle && shuffledHistory.length > 0) {
      const prevId = shuffledHistory.pop();
      if (getTrackById(prevId)) {
        loadTrack(prevId, true);
        return;
      }
    }
    const idx = queue.indexOf(currentTrackId);
    const prevIdx = idx <= 0 ? queue.length - 1 : idx - 1;
    loadTrack(queue[prevIdx], true);
  }

  function toggleShuffle() {
    shuffle = !shuffle;
    shuffledHistory = [];
    storage.savePrefs({ shuffle });
    updateControlButtons();
    onStateChange?.();
    return shuffle;
  }

  function cycleRepeat() {
    const order = ["off", "all", "one"];
    const next = order[(order.indexOf(repeatMode) + 1) % order.length];
    repeatMode = next;
    storage.savePrefs({ repeatMode });
    updateControlButtons();
    onStateChange?.();
    return repeatMode;
  }

  function setVolume(val) {
    volume = Math.min(1, Math.max(0, val));
    if (volume > 0) {
      lastNonZeroVolume = volume;
      muted = false;
    }
    storage.savePrefs({ volume, muted });
    applyAudioVolume();
  }

  function toggleMute() {
    muted = !muted;
    if (!muted && volume === 0) {
      volume = lastNonZeroVolume || 0.8;
    }
    storage.savePrefs({ volume, muted });
    applyAudioVolume();
  }

  function syncLikedButton(likedIds) {
    const liked = likedIds.includes(currentTrackId);
    elLikeBtn.classList.toggle("liked", liked);
    elLikeBtn.setAttribute("aria-pressed", String(liked));
    elLikeBtn.setAttribute("data-tooltip", liked ? "Remove from Liked Songs" : "Save to Liked Songs");
  }

  // Audio Element Listeners
  audio.addEventListener("loadedmetadata", () => {
    const track = getTrackById(currentTrackId);
    const dur = Number.isFinite(audio.duration) ? audio.duration : track?.duration || 0;
    elDuration.textContent = formatTime(dur);
  });

  audio.addEventListener("waiting", () => {
    if (isPlaying) {
      isLoading = true;
      updateControlButtons();
    }
  });

  audio.addEventListener("canplay", () => {
    if (isLoading) {
      isLoading = false;
      updateControlButtons();
    }
  });

  audio.addEventListener("timeupdate", () => {
    if (isSeeking) return;
    const dur = audio.duration || getTrackById(currentTrackId)?.duration || 0;
    const cur = audio.currentTime || 0;
    elCurrentTime.textContent = formatTime(cur);
    if (dur > 0) {
      const pct = (cur / dur) * 100;
      elSeek.value = String(Math.round((cur / dur) * 1000));
      updateRangeFill(elSeek, pct);
    }
  });

  audio.addEventListener("playing", () => {
    isLoading = false;
    isPlaying = true;
    updateControlButtons();
    onStateChange?.();
  });

  audio.addEventListener("pause", () => {
    if (!audio.ended) {
      isLoading = false;
      isPlaying = false;
      updateControlButtons();
      onStateChange?.();
    }
  });

  audio.addEventListener("ended", () => {
    nextTrack(true);
  });

  audio.addEventListener("error", () => {
    isLoading = false;
    isPlaying = false;
    updateControlButtons();
    const track = getTrackById(currentTrackId);
    const msg = `Failed to load audio for "${track ? track.title : "track"}". Check the audio file or skip to another track.`;
    showErrorBanner(msg);
    onError?.(msg);
    onStateChange?.();
  });

  // UI Control Listeners
  elPlayPause.addEventListener("click", togglePlayPause);
  elNext.addEventListener("click", () => nextTrack(false));
  elPrev.addEventListener("click", previousTrack);
  elShuffle.addEventListener("click", toggleShuffle);
  elRepeat.addEventListener("click", cycleRepeat);
  elMute.addEventListener("click", toggleMute);

  elLikeBtn.addEventListener("click", () => {
    if (currentTrackId) onLikeToggle?.(currentTrackId);
  });

  elAddBtn.addEventListener("click", () => {
    if (currentTrackId) onAddToPlaylist?.(currentTrackId);
  });

  elTitle.addEventListener("click", () => {
    const track = getTrackById(currentTrackId);
    if (track) onTitleClick?.(track);
  });

  elSeek.addEventListener("input", () => {
    isSeeking = true;
    const dur = audio.duration || getTrackById(currentTrackId)?.duration || 0;
    const ratio = Number(elSeek.value) / 1000;
    elCurrentTime.textContent = formatTime(dur * ratio);
    updateRangeFill(elSeek, ratio * 100);
  });

  elSeek.addEventListener("change", () => {
    const dur = audio.duration;
    if (Number.isFinite(dur) && dur > 0) {
      audio.currentTime = (Number(elSeek.value) / 1000) * dur;
    }
    isSeeking = false;
  });

  elVolume.addEventListener("input", () => {
    setVolume(Number(elVolume.value) / 100);
  });

  elErrorNext.addEventListener("click", () => {
    hideErrorBanner();
    nextTrack(false);
  });

  elErrorDismiss.addEventListener("click", hideErrorBanner);

  function init() {
    applyAudioVolume();
    loadTrack(currentTrackId, false);
  }

  return {
    init,
    playOrToggle,
    loadTrack,
    togglePlayPause,
    nextTrack: () => nextTrack(false),
    previousTrack,
    toggleMute,
    syncLikedButton,
    getState: () => ({
      currentTrackId,
      isPlaying,
      isLoading,
      shuffle,
      repeatMode,
      queue,
    }),
  };
}
