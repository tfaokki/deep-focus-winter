function makeWinterArtworkSvg(bg1, bg2, accent, motif = 'pines') {
  const motifMarkup =
    motif === 'lantern'
      ? `<circle cx="100" cy="78" r="24" fill="${accent}" opacity="0.22"/><rect x="88" y="64" width="24" height="30" rx="5" fill="none" stroke="#F4EFE4" stroke-width="2" opacity="0.85"/><circle cx="100" cy="79" r="5" fill="${accent}"/><path d="M100 54v10M88 94h24" stroke="#F4EFE4" stroke-width="1.6" opacity="0.7"/>`
      : motif === 'piano'
        ? `<circle cx="142" cy="54" r="14" fill="#F4EFE4" opacity="0.82"/><circle cx="147" cy="51" r="13" fill="${bg1}"/><path d="M36 146 Q100 116 164 140 L164 166 L36 166 Z" fill="${accent}" opacity="0.45"/><circle cx="58" cy="68" r="2" fill="#F4EFE4" opacity="0.7"/><circle cx="88" cy="52" r="1.5" fill="#F4EFE4" opacity="0.6"/><circle cx="118" cy="84" r="2" fill="#F4EFE4" opacity="0.65"/>`
        : motif === 'library'
          ? `<rect x="48" y="66" width="104" height="68" rx="6" fill="none" stroke="#F4EFE4" stroke-width="1.8" opacity="0.55"/><line x1="100" y1="66" x2="100" y2="134" stroke="#F4EFE4" stroke-width="1.5" opacity="0.45"/><line x1="48" y1="100" x2="152" y2="100" stroke="#F4EFE4" stroke-width="1.5" opacity="0.45"/><circle cx="130" cy="82" r="7" fill="${accent}" opacity="0.8"/>`
          : `<polygon points="62,148 84,84 106,148" fill="${accent}" opacity="0.62"/><polygon points="98,148 122,72 146,148" fill="${accent}" opacity="0.82"/><circle cx="56" cy="54" r="2.2" fill="#F4EFE4" opacity="0.75"/><circle cx="138" cy="48" r="1.8" fill="#F4EFE4" opacity="0.7"/><circle cx="102" cy="44" r="1.5" fill="#F4EFE4" opacity="0.6"/><circle cx="72" cy="70" r="1.6" fill="#F4EFE4" opacity="0.55"/>`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg1}"/><stop offset="100%" stop-color="${bg2}"/></linearGradient></defs><rect width="200" height="200" fill="url(#g)"/>${motifMarkup}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_LOCAL_ARTWORK = makeWinterArtworkSvg(
  '#232A24',
  '#354238',
  '#C2A673',
  'lantern'
);

export const BUILTIN_TRACKS = [
  {
    id: 'builtin_snowfall_prelude',
    title: 'Snowfall Prelude',
    artist: 'For Focus Notes · Winter Sessions',
    album: 'Quiet December',
    src: '/music/snowfall-prelude.wav',
    duration: 26.7,
    artwork: makeWinterArtworkSvg('#1A241E', '#2D3E33', '#7A9474', 'pines'),
    builtin: true
  },
  {
    id: 'builtin_midnight_fireplace',
    title: 'Midnight Fireplace',
    artist: 'For Focus Notes · Winter Sessions',
    album: 'Warm Hearth',
    src: '/music/midnight-fireplace.wav',
    duration: 29.1,
    artwork: makeWinterArtworkSvg('#2A1A1C', '#44282C', '#D2A66E', 'lantern'),
    builtin: true
  },
  {
    id: 'builtin_new_years_eve_piano',
    title: "New Year's Eve Piano",
    artist: 'For Focus Notes · Winter Sessions',
    album: 'First Frost',
    src: '/music/new-years-eve-piano.wav',
    duration: 25.3,
    artwork: makeWinterArtworkSvg('#152030', '#253954', '#CBB07E', 'piano'),
    builtin: true
  },
  {
    id: 'builtin_quiet_library_snow',
    title: 'Quiet Library Snow',
    artist: 'For Focus Notes · Winter Sessions',
    album: 'Evening Study',
    src: '/music/quiet-library-snow.wav',
    duration: 30.0,
    artwork: makeWinterArtworkSvg('#1D2026', '#2F3640', '#96A9BF', 'library'),
    builtin: true
  }
];

export const PLAYLIST_ICONS = [
  { id: 'ListMusic', label: 'Playlist' },
  { id: 'Music', label: 'Music' },
  { id: 'Snowflake', label: 'Winter' },
  { id: 'Coffee', label: 'Coffee' },
  { id: 'BookOpen', label: 'Study' },
  { id: 'Moon', label: 'Night' },
  { id: 'Sparkles', label: 'New Year' },
  { id: 'Headphones', label: 'Focus' },
  { id: 'Flame', label: 'Hearth' }
];

export const DEFAULT_PLAYLISTS = [
  {
    id: 'pl_winter_study',
    name: 'Winter Study Sessions',
    icon: 'Snowflake',
    builtin: true,
    trackIds: BUILTIN_TRACKS.map((t) => t.id)
  }
];

export function formatTrackTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}
