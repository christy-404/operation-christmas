import { $, sleep } from "./utils.js";

const VIDEO_READY_TIMEOUT_MS = 12000;
const VIDEO_END_GRACE_MS = 10000;
const VIDEO_CROSSFADE_MS = 500;
const PAGE_FALLBACK_FADE_MS = 500;

function waitForVideoReady(video, timeoutMs = VIDEO_READY_TIMEOUT_MS) {
  if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
    return Promise.resolve(true);
  }

  return new Promise(resolve => {
    let settled = false;
    const timer = window.setTimeout(() => finish(false), timeoutMs);

    function cleanup() {
      window.clearTimeout(timer);
      video.removeEventListener("loadeddata", onReady);
      video.removeEventListener("canplay", onReady);
      video.removeEventListener("error", onFailure);
      video.removeEventListener("abort", onFailure);
    }

    function finish(ready) {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(ready);
    }

    function onReady() { finish(true); }
    function onFailure() { finish(false); }

    video.addEventListener("loadeddata", onReady);
    video.addEventListener("canplay", onReady);
    video.addEventListener("error", onFailure);
    video.addEventListener("abort", onFailure);

    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) finish(true);
  });
}

/**
 * Fade the ENTIRE reveal layer away while lowering the MP4's own volume.
 * The video itself stays opaque. This reveals the already-open main page
 * directly and prevents the green overlay or a reset video frame flashing.
 */
function crossfadeRevealToPage(overlay, video, durationMs) {
  return new Promise(resolve => {
    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const duration = reduceMotion ? Math.min(durationMs, 120) : durationMs;
    const startVolume = video && !video.muted ? video.volume : 0;
    const startedAt = performance.now();
    let settled = false;
    let safetyTimer = null;

    const finish = () => {
      if (settled) return;
      settled = true;
      if (safetyTimer !== null) window.clearTimeout(safetyTimer);
      overlay.removeEventListener("transitionend", onTransitionEnd);
      if (video && !video.muted) video.volume = 0;
      resolve();
    };

    function onTransitionEnd(event) {
      if (event.target === overlay && event.propertyName === "opacity") finish();
    }

    // Set an explicit inline transition so legacy transform rules or a stale
    // stylesheet cannot suppress this one reveal's fade.
    overlay.style.opacity = "1";
    overlay.style.transition = "none";
    void overlay.offsetWidth;
    overlay.style.transition = `opacity ${duration}ms ease`;
    overlay.addEventListener("transitionend", onTransitionEnd);
    void overlay.offsetWidth;
    overlay.style.opacity = "0";

    // CSS transitionend is the normal completion path; this timer is the
    // fallback for backgrounded tabs and browsers that omit transitionend.
    safetyTimer = window.setTimeout(finish, duration + 120);

    const fadeAudio = now => {
      if (settled) return;
      const progress = duration <= 0 ? 1 : Math.min(1, (now - startedAt) / duration);
      if (video && !video.muted) {
        video.volume = Math.max(0, startVolume * (1 - progress));
      }
      if (progress < 1) window.requestAnimationFrame(fadeAudio);
    };
    window.requestAnimationFrame(fadeAudio);
  });
}

async function playVideoAndCrossfade(video, overlay) {
  const primePromise = video.__christmasPrimePromise;
  if (primePromise) {
    const primed = await primePromise;
    if (!primed) {
      console.warn("[Christmas Reveal] The click-time video start was blocked.");
      return false;
    }
  }

  const ready = await waitForVideoReady(video);
  if (!ready) {
    console.warn("[Christmas Reveal] The countdown video did not become ready.");
    return false;
  }

  video.controls = false;
  video.playsInline = true;
  video.loop = false;
  video.muted = true;
  video.volume = 0;
  video.classList.remove("is-fading");

  try {
    // Rewind while muted. If it was primed on the ENTER click, it is already
    // playing, so this does not need a new autoplay permission.
    video.currentTime = 0;
    await sleep(1000);
    await video.play();
  } catch (error) {
    console.warn("[Christmas Reveal] Video playback could not start:", error?.message || error);
    return false;
  }

  // Unmute only after the click-initiated video element is actively playing.
  video.muted = false;
  video.volume = 1;

  return new Promise(resolve => {
    let fadeStarted = false;
    let settled = false;
    let fadeTimer;
    let endTimer;

    const cleanup = () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(endTimer);
      video.removeEventListener("timeupdate", onTimeUpdate);
      video.removeEventListener("ended", onEnded);
      video.removeEventListener("error", onFailure);
      video.removeEventListener("abort", onFailure);
    };

    const finish = success => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(success);
    };

    const beginCrossfade = duration => {
      if (fadeStarted || settled) return;
      fadeStarted = true;
      crossfadeRevealToPage(overlay, video, duration).then(() => finish(true));
    };

    function onTimeUpdate() {
      if (!Number.isFinite(video.duration) || video.duration <= 0) return;
      const remainingMs = (video.duration - video.currentTime) * 1000;
      if (remainingMs <= VIDEO_CROSSFADE_MS) {
        beginCrossfade(VIDEO_CROSSFADE_MS);
      }
    }

    function onEnded() {
      // Safety path for a browser that skips the final timeupdate event.
      // It fades the final frame directly into the page; there is no pause gap.
      beginCrossfade(700);
    }

    function onFailure() {
      // A media error should still leave the visitor with the main page,
      // never the old 3-2-1 countdown or a stranded green overlay.
      beginCrossfade(PAGE_FALLBACK_FADE_MS);
    }

    video.addEventListener("timeupdate", onTimeUpdate);
    video.addEventListener("ended", onEnded);
    video.addEventListener("error", onFailure);
    video.addEventListener("abort", onFailure);

    const expectedDuration = Number.isFinite(video.duration) && video.duration > 0
      ? video.duration * 1000
      : 30000;

    endTimer = window.setTimeout(() => {
      console.warn("[Christmas Reveal] Video end event timed out; fading to the page.");
      beginCrossfade(PAGE_FALLBACK_FADE_MS);
    }, expectedDuration + VIDEO_END_GRACE_MS);

    // Check immediately in case the seek landed close to the end.
    onTimeUpdate();
  });
}

async function fadeToPageWithoutVideo(overlay) {
  await crossfadeRevealToPage(overlay, null, PAGE_FALLBACK_FADE_MS);
}

export async function runReveal(audio) {
  const overlay = $("#reveal");
  const video = $("#countdown-video");
  if (!overlay) return;

  const duck = audio?.beginDucking?.(0.4);
  try {
    // Keep the entrance playlist running beneath the reveal at 40% volume.
    overlay.classList.remove("is-crossfading", "is-sliding-away", "is-fading-to-page");
    overlay.style.removeProperty("transition-duration");
    overlay.style.removeProperty("transition");
    overlay.style.opacity = "1";
    overlay.hidden = false;
    document.body.classList.add("video-reveal-active");

    let videoCompleted = false;
    if (video) {
      video.hidden = false;
      video.style.opacity = "1";
      videoCompleted = await playVideoAndCrossfade(video, overlay);
    }

    if (!videoCompleted) {
      // No 3-2-1 fallback: a failed video fades directly to the main page.
      await fadeToPageWithoutVideo(overlay);
    }
  } finally {
    // Hide the overlay before resetting the video so a stale first frame
    // cannot flash over the page.
    if (video) {
      video.pause();
      video.loop = false;
      video.muted = true;
      video.volume = 0;
    }
    overlay.hidden = true;
    overlay.classList.remove("is-crossfading", "is-sliding-away", "is-fading-to-page");
    overlay.style.removeProperty("transition-duration");
    overlay.style.removeProperty("transition");
    overlay.style.removeProperty("opacity");
    document.body.classList.remove("video-reveal-active");
    if (video) {
      try { video.currentTime = 0; } catch { /* Ignore a late metadata reset. */ }
      delete video.__christmasPrimePromise;
      delete video.dataset.christmasPrime;
    }
    // Resume the entrance soundtrack at its original level. app.js then
    // crossfades into the main playlist after this reveal completes.
    if (duck?.id !== undefined) await audio?.endDucking?.(duck.id);
  }
}
