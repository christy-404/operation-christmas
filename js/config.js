/**
 * Owner-editable configuration.
 * Replace bracketed placeholders only when the actual values/files are available.
 * Never place a Supabase service-role key or passcode secret in this file.
 */
const CONFIG = {
  app: { name: "The Mystery Christmas Friend", year: 2026 },
  dates: { christmas: "2026-12-25T00:00:00", postChristmasFrom: "2026-12-27T00:00:00" },
  supabase: {
    url: "https://mzkapvdioeaywrbabcia.supabase.co",
    anonKey: "sb_publishable_8ULTzTZMFDkHj44ZwQYJGQ_yidg7bcK",
    functions: {
      verifyPasscode: "verify-passcode",
      submitTimeCapsule: "submit-time-capsule"
    }
  },
 
  carousel: { intervalMs: 5200 },
  snowfall: {
    count: 65,
    minSize: 1,
    maxSize: 3.6,
    minSpeed: 18,
    maxSpeed: 54
  },

  audio: {
    // Background music
    entrance: "assets/audio/music/entrance-christmas-music.mp3",
    main: "assets/audio/music/main-christmas-music.mp3",

    // Additional music tracks
    celebration: "assets/audio/music/christmas-celebration.mp3",
    celebrationStinger: "assets/audio/music/christmas-celebration-stinger.mp3",
    intro: "assets/audio/music/christmas-intro.mp3",
    cardMusic: "assets/audio/music/christmas-card-music.mp3",
    cinematic: "assets/audio/music/cinematic-success-transition.mp3",
    jingleBells: "assets/audio/music/jingle-bells-music.mp3",

    // Sound effects
    bell: "assets/audio/sound-effects/sleigh-bells.mp3",
    click: "assets/audio/sound-effects/button-click.mp3",
    envelope: "assets/audio/sound-effects/envelope-open.mp3",
    navigation: "assets/audio/sound-effects/navigation-click.mp3",
    gift: "assets/audio/sound-effects/festive-notification.mp3",
    sparkle: "assets/audio/sound-effects/magical-sparkle.mp3",
    whoosh: "assets/audio/sound-effects/cinematic-whoosh.mp3",
    fastWhoosh: "assets/audio/sound-effects/fast-whoosh.mp3",
    success: "assets/audio/sound-effects/success-chime.mp3",
    notification: "assets/audio/sound-effects/festive-notification.mp3",
    switch: "assets/audio/sound-effects/ui-switch.mp3",
    error: "assets/audio/sound-effects/verification-error.mp3"
  },

  video: {
    countdown: "assets/video/christmas-countdown.mp4",
    giftSurprise: "assets/video/christmas-gift-surprise.mp4",
    timeCapsule: "assets/video/christmas-time-capsule-burial.mp4"
  },

  content: {
    message: `Hope this Christmas brings you lots of happiness, laughter and good memories!

  It's been another year full of classes, random moments and unexpected surprises. Wishing you a wonderful holiday season, plenty of fun and an amazing year ahead.

  Enjoy the holidays, spend time with your loved ones and make the most of the break!`,

    signature: "Christiano S Koodathinkal",

    finalMessage: "Hope to see you around next year. Until then, have a wonderful Christmas and an amazing New Year! ✨",

    finalSignature: "Ho Ho Ho! 🎅"
  },

  messages: [
    "May your Christmas be full of warm lights, good food and very little stress.",
    "Official North Pole reminder: take a break and enjoy something lovely today.",
    "Wishing you a season full of little wins and happy surprises.",
    "May the festive playlist be excellent and the hot chocolate never run out.",
    "A tiny reminder that you deserve a peaceful and cheerful holiday."
  ],

  limits: {
    capsuleCharacters: 500
  }
};
export default Object.freeze(CONFIG);
