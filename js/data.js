// Sample Music Library (24 original synthesized royalty-free tracks across 8 albums)

export const FALLBACK_ARTWORK = "assets/images/playlist-default.svg";

export const ALBUMS = [
  {
    id: "alb-neon",
    title: "Neon Horizon",
    artist: "Kairo Synth",
    year: 2025,
    genre: "Synthwave",
    artwork: "assets/images/album-01.svg",
  },
  {
    id: "alb-rainy",
    title: "Rainy Windowpane",
    artist: "Mellow Reed",
    year: 2025,
    genre: "Lo-Fi Beats",
    artwork: "assets/images/album-02.svg",
  },
  {
    id: "alb-orbital",
    title: "Orbital Drift",
    artist: "Sora Takahashi",
    year: 2024,
    genre: "Ambient",
    artwork: "assets/images/album-03.svg",
  },
  {
    id: "alb-velvet",
    title: "Velvet Midnight",
    artist: "Luma Collective",
    year: 2025,
    genre: "Deep House",
    artwork: "assets/images/album-04.svg",
  },
  {
    id: "alb-golden",
    title: "Golden Hour Echoes",
    artist: "Hazel & Finch",
    year: 2024,
    genre: "Indie Chill",
    artwork: "assets/images/album-05.svg",
  },
  {
    id: "alb-espresso",
    title: "Espresso & Vinyl",
    artist: "Theo Bennett",
    year: 2025,
    genre: "Jazz Hop",
    artwork: "assets/images/album-06.svg",
  },
  {
    id: "alb-cedar",
    title: "Cedar & Strings",
    artist: "Clara Wren",
    year: 2024,
    genre: "Acoustic",
    artwork: "assets/images/album-07.svg",
  },
  {
    id: "alb-circuit",
    title: "Circuit Breaker",
    artist: "Volt Division",
    year: 2026,
    genre: "Electronic",
    artwork: "assets/images/album-08.svg",
  },
];

export const TRACKS = [
  // Album 1: Neon Horizon
  {
    id: "trk-01",
    title: "Midnight Arcade",
    artist: "Kairo Synth",
    albumId: "alb-neon",
    album: "Neon Horizon",
    genre: "Synthwave",
    category: "Night Drive",
    duration: 26,
    artwork: "assets/images/album-01.svg",
    audioUrl: "assets/audio/track-01.m4a",
  },
  {
    id: "trk-02",
    title: "Chrome Boulevard",
    artist: "Kairo Synth",
    albumId: "alb-neon",
    album: "Neon Horizon",
    genre: "Synthwave",
    category: "Workout",
    duration: 24,
    artwork: "assets/images/album-01.svg",
    audioUrl: "assets/audio/track-02.m4a",
  },
  {
    id: "trk-03",
    title: "Starlight Overdrive",
    artist: "Kairo Synth",
    albumId: "alb-neon",
    album: "Neon Horizon",
    genre: "Synthwave",
    category: "Night Drive",
    duration: 27,
    artwork: "assets/images/album-01.svg",
    audioUrl: "assets/audio/track-03.m4a",
  },

  // Album 2: Rainy Windowpane
  {
    id: "trk-04",
    title: "Steam on the Glass",
    artist: "Mellow Reed",
    albumId: "alb-rainy",
    album: "Rainy Windowpane",
    genre: "Lo-Fi Beats",
    category: "Focus",
    duration: 25,
    artwork: "assets/images/album-02.svg",
    audioUrl: "assets/audio/track-04.m4a",
  },
  {
    id: "trk-05",
    title: "Paperback Afternoon",
    artist: "Mellow Reed",
    albumId: "alb-rainy",
    album: "Rainy Windowpane",
    genre: "Lo-Fi Beats",
    category: "Chill",
    duration: 23,
    artwork: "assets/images/album-02.svg",
    audioUrl: "assets/audio/track-05.m4a",
  },
  {
    id: "trk-06",
    title: "Subway Dusk",
    artist: "Mellow Reed",
    albumId: "alb-rainy",
    album: "Rainy Windowpane",
    genre: "Lo-Fi Beats",
    category: "Focus",
    duration: 26,
    artwork: "assets/images/album-02.svg",
    audioUrl: "assets/audio/track-06.m4a",
  },

  // Album 3: Orbital Drift
  {
    id: "trk-07",
    title: "Aether Tide",
    artist: "Sora Takahashi",
    albumId: "alb-orbital",
    album: "Orbital Drift",
    genre: "Ambient",
    category: "Sleep",
    duration: 29,
    artwork: "assets/images/album-03.svg",
    audioUrl: "assets/audio/track-07.m4a",
  },
  {
    id: "trk-08",
    title: "Lunar Reverie",
    artist: "Sora Takahashi",
    albumId: "alb-orbital",
    album: "Orbital Drift",
    genre: "Ambient",
    category: "Focus",
    duration: 31,
    artwork: "assets/images/album-03.svg",
    audioUrl: "assets/audio/track-08.m4a",
  },
  {
    id: "trk-09",
    title: "Zero Gravity Bloom",
    artist: "Sora Takahashi",
    albumId: "alb-orbital",
    album: "Orbital Drift",
    genre: "Ambient",
    category: "Sleep",
    duration: 28,
    artwork: "assets/images/album-03.svg",
    audioUrl: "assets/audio/track-09.m4a",
  },

  // Album 4: Velvet Midnight
  {
    id: "trk-10",
    title: "Rooftop Pulse",
    artist: "Luma Collective",
    albumId: "alb-velvet",
    album: "Velvet Midnight",
    genre: "Deep House",
    category: "Party",
    duration: 28,
    artwork: "assets/images/album-04.svg",
    audioUrl: "assets/audio/track-10.m4a",
  },
  {
    id: "trk-11",
    title: "Afterhours Groove",
    artist: "Luma Collective",
    albumId: "alb-velvet",
    album: "Velvet Midnight",
    genre: "Deep House",
    category: "Night Drive",
    duration: 27,
    artwork: "assets/images/album-04.svg",
    audioUrl: "assets/audio/track-11.m4a",
  },
  {
    id: "trk-12",
    title: "Satin Horizon",
    artist: "Luma Collective",
    albumId: "alb-velvet",
    album: "Velvet Midnight",
    genre: "Deep House",
    category: "Party",
    duration: 28,
    artwork: "assets/images/album-04.svg",
    audioUrl: "assets/audio/track-12.m4a",
  },

  // Album 5: Golden Hour Echoes
  {
    id: "trk-13",
    title: "Coastal Highway",
    artist: "Hazel & Finch",
    albumId: "alb-golden",
    album: "Golden Hour Echoes",
    genre: "Indie Chill",
    category: "Chill",
    duration: 26,
    artwork: "assets/images/album-05.svg",
    audioUrl: "assets/audio/track-13.m4a",
  },
  {
    id: "trk-14",
    title: "Sunlit Polaroids",
    artist: "Hazel & Finch",
    albumId: "alb-golden",
    album: "Golden Hour Echoes",
    genre: "Indie Chill",
    category: "Chill",
    duration: 24,
    artwork: "assets/images/album-05.svg",
    audioUrl: "assets/audio/track-14.m4a",
  },
  {
    id: "trk-15",
    title: "Amber Courtyard",
    artist: "Hazel & Finch",
    albumId: "alb-golden",
    album: "Golden Hour Echoes",
    genre: "Indie Chill",
    category: "Focus",
    duration: 27,
    artwork: "assets/images/album-05.svg",
    audioUrl: "assets/audio/track-15.m4a",
  },

  // Album 6: Espresso & Vinyl
  {
    id: "trk-16",
    title: "Warm Crema",
    artist: "Theo Bennett",
    albumId: "alb-espresso",
    album: "Espresso & Vinyl",
    genre: "Jazz Hop",
    category: "Focus",
    duration: 28,
    artwork: "assets/images/album-06.svg",
    audioUrl: "assets/audio/track-16.m4a",
  },
  {
    id: "trk-17",
    title: "Blue Note Corner",
    artist: "Theo Bennett",
    albumId: "alb-espresso",
    album: "Espresso & Vinyl",
    genre: "Jazz Hop",
    category: "Chill",
    duration: 27,
    artwork: "assets/images/album-06.svg",
    audioUrl: "assets/audio/track-17.m4a",
  },
  {
    id: "trk-18",
    title: "Late Morning Brass",
    artist: "Theo Bennett",
    albumId: "alb-espresso",
    album: "Espresso & Vinyl",
    genre: "Jazz Hop",
    category: "Chill",
    duration: 29,
    artwork: "assets/images/album-06.svg",
    audioUrl: "assets/audio/track-18.m4a",
  },

  // Album 7: Cedar & Strings
  {
    id: "trk-19",
    title: "Pinecone Trail",
    artist: "Clara Wren",
    albumId: "alb-cedar",
    album: "Cedar & Strings",
    genre: "Acoustic",
    category: "Chill",
    duration: 24,
    artwork: "assets/images/album-07.svg",
    audioUrl: "assets/audio/track-19.m4a",
  },
  {
    id: "trk-20",
    title: "Morning Dew",
    artist: "Clara Wren",
    albumId: "alb-cedar",
    album: "Cedar & Strings",
    genre: "Acoustic",
    category: "Focus",
    duration: 23,
    artwork: "assets/images/album-07.svg",
    audioUrl: "assets/audio/track-20.m4a",
  },
  {
    id: "trk-21",
    title: "Lanterns by the Creek",
    artist: "Clara Wren",
    albumId: "alb-cedar",
    album: "Cedar & Strings",
    genre: "Acoustic",
    category: "Sleep",
    duration: 25,
    artwork: "assets/images/album-07.svg",
    audioUrl: "assets/audio/track-21.m4a",
  },

  // Album 8: Circuit Breaker
  {
    id: "trk-22",
    title: "Protocol Nine",
    artist: "Volt Division",
    albumId: "alb-circuit",
    album: "Circuit Breaker",
    genre: "Electronic",
    category: "Workout",
    duration: 26,
    artwork: "assets/images/album-08.svg",
    audioUrl: "assets/audio/track-22.m4a",
  },
  {
    id: "trk-23",
    title: "Kinetic Grid",
    artist: "Volt Division",
    albumId: "alb-circuit",
    album: "Circuit Breaker",
    genre: "Electronic",
    category: "Workout",
    duration: 27,
    artwork: "assets/images/album-08.svg",
    audioUrl: "assets/audio/track-23.m4a",
  },
  {
    id: "trk-24",
    title: "Hyperlink Surge",
    artist: "Volt Division",
    albumId: "alb-circuit",
    album: "Circuit Breaker",
    genre: "Electronic",
    category: "Party",
    duration: 26,
    artwork: "assets/images/album-08.svg",
    audioUrl: "assets/audio/track-24.m4a",
  },
];

export const CURATED_MIXES = [
  {
    id: "mix-daily",
    title: "Daily Pulse Mix",
    description: "Fresh Synthwave, Deep House, and Indie Chill tailored for your day.",
    artwork: "assets/images/mix-daily.svg",
    trackIds: ["trk-01", "trk-10", "trk-13", "trk-16", "trk-22", "trk-04"],
  },
  {
    id: "mix-focus",
    title: "Deep Focus Flow",
    description: "Warm Lo-Fi, Ambient, and Acoustic instrumentals to stay in the zone.",
    artwork: "assets/images/mix-focus.svg",
    trackIds: ["trk-04", "trk-06", "trk-08", "trk-15", "trk-16", "trk-20"],
  },
  {
    id: "mix-night",
    title: "Night Drive Radio",
    description: "Neon synth grooves and late-night house rhythms for open roads.",
    artwork: "assets/images/mix-night.svg",
    trackIds: ["trk-01", "trk-03", "trk-11", "trk-12", "trk-23", "trk-24"],
  },
  {
    id: "mix-chill",
    title: "Sunday Slowdown",
    description: "Gentle acoustic strings, jazz hop beats, and golden hour warmth.",
    artwork: "assets/images/album-05.svg",
    trackIds: ["trk-05", "trk-13", "trk-14", "trk-17", "trk-19", "trk-21"],
  },
];

export const TRENDING_IDS = ["trk-10", "trk-01", "trk-22", "trk-16", "trk-04", "trk-13"];

export const DEFAULT_PLAYLISTS = [
  {
    id: "pl-coding",
    name: "Late Night Coding",
    description: "Steady lo-fi & ambient textures for shipping clean code.",
    trackIds: ["trk-04", "trk-08", "trk-16", "trk-01"],
  },
  {
    id: "pl-sprint",
    name: "High Energy Sprint",
    description: "Driving synthwave and electronic beats.",
    trackIds: ["trk-22", "trk-23", "trk-10", "trk-02"],
  },
];

export const GENRES = [
  "All",
  "Synthwave",
  "Lo-Fi Beats",
  "Ambient",
  "Deep House",
  "Indie Chill",
  "Jazz Hop",
  "Acoustic",
  "Electronic",
];

export function getTrackById(id) {
  return TRACKS.find((t) => t.id === id) || null;
}

export function getAlbumById(id) {
  return ALBUMS.find((a) => a.id === id) || null;
}

export function getTracksByAlbum(albumId) {
  return TRACKS.filter((t) => t.albumId === albumId);
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}
