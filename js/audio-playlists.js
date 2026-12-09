/**
 * Edit these arrays to choose which music plays in each part of the site.
 * Keys must match entries in CONFIG.audio in your private js/config.js.
 * Short stingers and sound effects should not be put in a looping playlist.
 */
export const AUDIO_PLAYLISTS = Object.freeze({
  entrance: Object.freeze([
    "entrance",
    "intro"
  ]),
  main: Object.freeze([
    "main",
    "celebration",
    "jingleBells",
    "cardMusic"
  ])
});

export const MUSIC_CROSSFADE_MS = 1100;
export const MUSIC_END_CROSSFADE_MS = 1400;
