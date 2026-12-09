# Operation Christmas — final integration fixes

This build keeps the existing HTML/CSS/vanilla-JS + Supabase architecture and the private owner configuration. It does not change your Supabase schema, Edge Functions, secrets, or deployment settings.

## Important first step

Read `CONFIG_UPDATE_GUIDE.md`. The ZIP deliberately excludes `js/config.js`; keep your existing copy and add only `CONFIG.video.timeCapsule` as shown in that guide. Do not overwrite your Supabase settings.

## Video behaviour

- The newspaper countdown reveal, wrapped-gift video, and time-capsule burial video now use the same shared video settings: a smooth 500 ms audio fade (120 ms for reduced-motion users), a video soundtrack target of 82%, and background-music ducking to 40% of the visitor's chosen music volume.
- The gift and time-capsule scenes share one player and overlay. They fade out at the end, pause and release their media source, hide the overlay, restore the background music, and return focus when appropriate.
- A separate close-safety timer closes the overlay even when a mobile browser throttles animation frames. A media-end watchdog also covers missed `ended`/`timeupdate` events.
- The gift card returns to its closed state after the video finishes or is closed.
- Submitting a valid time-capsule message primes the supplied burial video during the submit tap. After Supabase confirms that the message was saved, the video is revealed automatically. A failed save cancels the primed video; a failed playback shows a retry option.
- The time-capsule MP4 already contains an AAC soundtrack. Its companion MP3 is kept as an unused alternate and is not played on top of the MP4, avoiding doubled audio.
- The countdown reveal still waits one second after the reveal overlay appears before starting the countdown clip.

## Music and sound behaviour

- Music does not start on page load or on an arbitrary touch/key press. The entrance playlist starts only from the newspaper's “Continue to code desk” action or the passcode-submit gesture.
- The main playlist takes over after the reveal. When the browser blocks that later start, the music control returns to the muted state and the page asks for a deliberate tap; it does not claim music is playing when it is not.
- The visitor's volume and mute choice are preserved when video ducking begins and ends. Video scenes do not force the background music to full volume.
- The envelope sound effect plays for the first 1.5 seconds only when the card is opened.
- Manual newspaper carousel controls use the soft click effect; carousel auto-advance remains silent. Navigation, menu toggles, notes, gifts, the Easter egg, verification feedback, and capsule success also have their assigned effects.
- The optional spoken `hohoho.mp3` file is not included in the supplied assets. The Easter egg therefore uses the supplied festive notification and sleigh-bell sounds, not a spoken Santa recording.
- `celebrationStinger`, `cinematic`, and `fastWhoosh` are retained as configured optional assets but are not put into the looping playlists or layered over other sounds. This avoids competing audio.

## Phone and tablet support

The supplied project already had a separate phone layout. This build preserves it and improves the phone newspaper, mobile navigation (including compact landscape phones), larger carousel touch targets, passcode and time-capsule input sizing, stacked surprise cards, safe-area spacing, and the full-screen video controls. The phone layout is designed responsively; it has not been certified on a physical device in this environment.

## Files and duplicates

- `css/main.css` and `css/device-layout.css` remain the active stylesheets. The old, unlinked `css/final-transition-and-card.css` patch and empty `css/add-to-main.css` compatibility file were removed so there is one authoritative set of styles.
- `assets/video/1.mp4` was byte-identical to `assets/video/christmas-countdown.mp4` and was removed as a duplicate.
- The other unreferenced source clips (`1.2.mp4` and `2.mp4`) are retained and are not wired to any feature.

## Validation performed

- All JavaScript modules pass Node syntax checks.
- HTML audit: no duplicate IDs and no missing local `src`/`href` references.
- CSS parsing completed with no parse errors.
- All configured audio and video paths exist in this project.
- `ffprobe` confirms the three configured MP4s contain H.264 video and AAC audio streams.
- Simulated tests passed for the shared player's natural end, manual close, time-capsule priming, blocked playback cleanup, and for the audio manager's no-load-autoplay, explicit entrance start, playlist handoff, and mute/resume behaviour.

A real browser render could not be completed here: the local Chromium environment blocked navigation to the project with `ERR_BLOCKED_BY_ADMINISTRATOR`. Consequently, this is not a claim of end-to-end testing in Chrome/Safari or on a physical phone. Please test the merged project locally and then on your phone before publishing.
