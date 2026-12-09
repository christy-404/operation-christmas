/** Shared presentation settings for every cinematic video in the experience. */
export const VIDEO_AUDIO_DUCK_RATIO = 0.4;
export const VIDEO_TARGET_VOLUME = 0.82;
export const VIDEO_FADE_DURATION_MS = 500;
export const VIDEO_END_GRACE_MS = 3500;

export function getVideoFadeDuration(durationMs = VIDEO_FADE_DURATION_MS) {
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return reduceMotion ? Math.min(120, durationMs) : durationMs;
}

/** Smoothly fade an individual video's soundtrack without changing music volume. */
export function fadeVideoVolume(video, targetVolume, durationMs = VIDEO_FADE_DURATION_MS, isCurrent = () => true) {
  if (!video) return Promise.resolve(false);

  const startVolume = Number.isFinite(video.volume) ? video.volume : 0;
  const target = Math.min(1, Math.max(0, targetVolume));
  const duration = getVideoFadeDuration(durationMs);

  if (duration <= 0) {
    if (isCurrent()) video.volume = target;
    return Promise.resolve(isCurrent());
  }

  return new Promise(resolve => {
    const startedAt = performance.now();
    const step = now => {
      if (!isCurrent()) {
        resolve(false);
        return;
      }

      const progress = Math.min(1, (now - startedAt) / duration);
      // Smoothstep easing avoids an abrupt start or stop in the soundtrack.
      const eased = progress * progress * (3 - 2 * progress);
      video.volume = startVolume + (target - startVolume) * eased;

      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        video.volume = target;
        resolve(true);
      }
    };

    window.requestAnimationFrame(step);
  });
}
