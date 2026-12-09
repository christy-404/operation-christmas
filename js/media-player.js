import { isAssetPlaceholder } from "./utils.js";
import {
  VIDEO_AUDIO_DUCK_RATIO,
  VIDEO_END_GRACE_MS,
  VIDEO_FADE_DURATION_MS,
  VIDEO_TARGET_VOLUME,
  fadeVideoVolume,
  getVideoFadeDuration
} from "./video-settings.js";

/** Shared full-screen player for every non-countdown video. */
export class MediaPlayer {
  constructor(audio) {
    this.audio = audio;
    this.overlay = document.querySelector("#cinematic-video-overlay");
    this.video = document.querySelector("#cinematic-video");
    this.closeButton = document.querySelector("#cinematic-video-close");
    this.retryButton = document.querySelector("#cinematic-video-retry");
    this.status = document.querySelector("#cinematic-video-status");

    this.active = false;
    this.duckId = null;
    this.primed = null;
    this.endTimer = null;
    this.closeTimer = null;
    this.volumeFadeVersion = 0;
    this.fadeStarted = false;
    this.previousFocus = null;
    this.resolvePlayback = null;
    this.finishPromise = null;
    this.playbackFailed = false;

    this.onCloseClick = () => {
      if (this.active) this.beginFade();
      else void this.finishPlayback(!this.playbackFailed);
    };
    this.onRetryClick = () => { void this.retryPlayback(); };
    this.onTimeUpdate = () => {
      if (!this.active || this.fadeStarted) return;
      if (!Number.isFinite(this.video.duration) || this.video.duration <= 0) return;
      const remaining = this.video.duration - this.video.currentTime;
      if (remaining <= VIDEO_FADE_DURATION_MS / 1000) this.beginFade();
    };
    this.onEnded = () => this.beginFade();
    this.onLoadedMetadata = () => { if (this.active) this.armEndWatchdog(); };
    this.onError = () => { void this.failPlayback("This video could not be loaded. Check the MP4 path in js/config.js and try again."); };
    this.onKeyDown = event => {
      if (!this.overlay || this.overlay.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        this.onCloseClick();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [this.closeButton, this.retryButton].filter(element =>
        element && !element.hidden && !element.disabled
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus({ preventScroll: true });
      }
    };

    this.closeButton?.addEventListener("click", this.onCloseClick);
    this.retryButton?.addEventListener("click", this.onRetryClick);
    document.addEventListener("keydown", this.onKeyDown);
  }

  configureSource(source) {
    if (!this.video || !this.overlay || !source || isAssetPlaceholder(source)) return false;
    if (this.active || this.primed || this.resolvePlayback) return false;

    this.stopCurrentMedia();
    this.previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.video.removeAttribute("src");
    this.video.load();
    this.video.src = source;
    this.video.preload = "auto";
    this.video.playsInline = true;
    this.video.controls = false;
    this.video.loop = false;
    this.video.muted = false;
    // Start the video's own soundtrack silently and fade it up after playback
    // is confirmed, while the background playlist ducks to the shared level.
    this.video.volume = 0;
    this.video.style.opacity = "";

    this.overlay.hidden = false;
    this.overlay.setAttribute("aria-hidden", "false");
    this.overlay.classList.remove("is-priming", "is-visible", "is-fading-out");
    this.overlay.style.removeProperty("transition");
    this.overlay.style.opacity = "0";
    void this.overlay.offsetWidth;
    this.overlay.style.removeProperty("opacity");
    if (this.status) this.status.hidden = true;
    if (this.retryButton) this.retryButton.hidden = true;

    this.fadeStarted = false;
    this.playbackFailed = false;
    return true;
  }

  attachPlaybackListeners() {
    if (!this.video) return;
    this.video.addEventListener("timeupdate", this.onTimeUpdate);
    this.video.addEventListener("ended", this.onEnded);
    this.video.addEventListener("loadedmetadata", this.onLoadedMetadata);
    this.video.addEventListener("error", this.onError);
  }

  detachPlaybackListeners() {
    this.video?.removeEventListener("timeupdate", this.onTimeUpdate);
    this.video?.removeEventListener("ended", this.onEnded);
    this.video?.removeEventListener("loadedmetadata", this.onLoadedMetadata);
    this.video?.removeEventListener("error", this.onError);
  }

  clearEndTimer() {
    if (this.endTimer !== null) window.clearTimeout(this.endTimer);
    this.endTimer = null;
  }

  clearCloseTimer() {
    if (this.closeTimer !== null) window.clearTimeout(this.closeTimer);
    this.closeTimer = null;
  }

  armEndWatchdog() {
    this.clearEndTimer();
    if (!this.video) return;
    const hasFiniteDuration = Number.isFinite(this.video.duration) && this.video.duration > 0;
    const remainingMs = hasFiniteDuration
      ? Math.max(0, this.video.duration - this.video.currentTime) * 1000
      : 120000;
    // Some mobile browsers omit the final timeupdate/ended event. When metadata
    // is late or missing, retain a conservative two-minute safety deadline.
    this.endTimer = window.setTimeout(() => {
      if (this.active) {
        console.warn("[Christmas Video] End-event watchdog reached; closing the video safely.");
        this.beginFade();
      }
    }, remainingMs + (hasFiniteDuration ? VIDEO_END_GRACE_MS : 0));
  }

  beginAudioDucking() {
    if (this.duckId !== null || !this.audio) return;
    const duck = this.audio.beginDucking(VIDEO_AUDIO_DUCK_RATIO);
    this.duckId = duck.id;
    void duck.ready;
  }

  async restoreAudio() {
    if (this.duckId === null || !this.audio) return;
    const id = this.duckId;
    this.duckId = null;
    await this.audio.endDucking(id);
  }

  fadeVideoTo(target, durationMs = VIDEO_FADE_DURATION_MS) {
    const version = ++this.volumeFadeVersion;
    return fadeVideoVolume(
      this.video,
      target,
      durationMs,
      () => version === this.volumeFadeVersion
    );
  }

  /** Prime capsule playback during the submit tap so mobile browsers authorise it. */
  primeVideo(source) {
    if (!this.configureSource(source)) return false;
    this.overlay.classList.add("is-priming");
    this.overlay.setAttribute("aria-hidden", "true");
    this.video.muted = true;
    this.video.volume = 0;
    this.video.loop = true;

    try {
      const playAttempt = this.video.play();
      this.primed = {
        source,
        promise: Promise.resolve(playAttempt).then(() => true).catch(error => {
          console.warn("[Christmas Video] Muted pre-start was blocked:", error?.message || error);
          return false;
        })
      };
      return true;
    } catch (error) {
      console.warn("[Christmas Video] Could not prime the video:", error?.message || error);
      this.cancelPrime();
      return false;
    }
  }

  cancelPrime() {
    // Also clean up the prepared overlay when play() throws synchronously
    // before this.primed can be assigned.
    this.primed = null;
    this.volumeFadeVersion += 1;
    this.video?.pause();
    if (this.video) {
      this.video.loop = false;
      this.video.muted = true;
      this.video.volume = 0;
      this.video.removeAttribute("src");
      this.video.load();
    }
    if (this.overlay) {
      this.overlay.hidden = true;
      this.overlay.setAttribute("aria-hidden", "true");
      this.overlay.classList.remove("is-priming", "is-visible", "is-fading-out");
      this.overlay.style.removeProperty("opacity");
    }
  }

  async playPrimedVideo() {
    if (!this.primed || !this.video || !this.overlay) return false;
    const primed = this.primed;
    this.primed = null;
    const ready = await primed.promise;

    if (!ready) {
      this.cancelPrimedSource();
      // A retry prompt is shown if this later attempt is blocked by the browser.
      return this.playVideo(primed.source);
    }

    this.video.loop = false;
    try { this.video.currentTime = 0; } catch { /* Metadata may still be settling. */ }
    this.video.muted = false;
    this.video.volume = 0;
    this.overlay.classList.remove("is-priming", "is-fading-out");
    this.overlay.setAttribute("aria-hidden", "false");
    this.overlay.classList.add("is-visible");

    this.beginAudioDucking();
    this.active = true;
    this.fadeStarted = false;
    this.playbackFailed = false;
    this.attachPlaybackListeners();
    const completion = this.waitForPlaybackEnd();
    this.closeButton?.focus({ preventScroll: true });

    if (this.video.paused) {
      try {
        const playAttempt = this.video.play();
        await playAttempt;
      } catch (error) {
        console.warn("[Christmas Video] Time-capsule playback was blocked:", error?.message || error);
        await this.failPlayback("Tap Play video to start the time-capsule scene.");
        return completion;
      }
    }

    void this.fadeVideoTo(VIDEO_TARGET_VOLUME);
    this.armEndWatchdog();
    return completion;
  }

  cancelPrimedSource() {
    this.video?.pause();
    if (this.video) {
      this.video.muted = true;
      this.video.volume = 0;
      this.video.removeAttribute("src");
      this.video.load();
    }
    if (this.overlay) {
      this.overlay.hidden = true;
      this.overlay.setAttribute("aria-hidden", "true");
      this.overlay.classList.remove("is-priming", "is-visible", "is-fading-out");
    }
  }

  async playVideo(source) {
    if (!this.configureSource(source)) {
      console.warn("[Christmas Video] No valid video source was configured:", source);
      return false;
    }

    this.overlay.classList.add("is-visible");
    this.beginAudioDucking();
    this.active = true;
    this.attachPlaybackListeners();
    const completion = this.waitForPlaybackEnd();

    // Keep play() in the original click handler's synchronous call stack for
    // iOS/Safari; do not await anything before invoking it.
    try {
      const playAttempt = this.video.play();
      await playAttempt;
      this.closeButton?.focus({ preventScroll: true });
      void this.fadeVideoTo(VIDEO_TARGET_VOLUME);
      this.armEndWatchdog();
    } catch (error) {
      console.warn("[Christmas Video] Video playback was blocked:", error?.message || error);
      await this.failPlayback("Tap Play video to try this scene again.");
    }

    return completion;
  }

  waitForPlaybackEnd() {
    return new Promise(resolve => {
      this.resolvePlayback = resolve;
    });
  }

  showRetry(message) {
    if (this.status) {
      this.status.textContent = message;
      this.status.hidden = false;
    }
    if (this.retryButton) this.retryButton.hidden = false;
    this.overlay?.setAttribute("aria-hidden", "false");
    this.overlay?.classList.remove("is-fading-out");
    this.overlay?.classList.add("is-visible");
  }

  async retryPlayback() {
    if (!this.video || !this.overlay || !this.playbackFailed) return;
    if (this.status) this.status.hidden = true;
    if (this.retryButton) this.retryButton.hidden = true;

    this.video.muted = false;
    this.video.volume = 0;
    this.video.loop = false;
    this.beginAudioDucking();
    this.active = true;
    this.playbackFailed = false;
    this.fadeStarted = false;
    this.attachPlaybackListeners();

    try {
      const playAttempt = this.video.play();
      await playAttempt;
      void this.fadeVideoTo(VIDEO_TARGET_VOLUME);
      this.armEndWatchdog();
    } catch (error) {
      console.warn("[Christmas Video] Retry failed:", error?.message || error);
      await this.failPlayback("Playback is still unavailable. Check the MP4 and try again.");
    }
  }

  beginFade(durationMs = VIDEO_FADE_DURATION_MS) {
    if (!this.active || this.fadeStarted) return;
    this.fadeStarted = true;
    this.active = false;
    this.clearEndTimer();
    this.clearCloseTimer();
    this.overlay?.classList.remove("is-visible");
    this.overlay?.classList.add("is-fading-out");
    // requestAnimationFrame can be throttled while a phone tab is backgrounded.
    // This independent timer guarantees the player is hidden even if the fade
    // animation callback is delayed or never delivered.
    this.closeTimer = window.setTimeout(() => {
      void this.finishPlayback(!this.playbackFailed);
    }, getVideoFadeDuration(durationMs) + 450);
    void this.fadeVideoTo(0, durationMs).then(finished => {
      if (finished) void this.finishPlayback(!this.playbackFailed);
    });
  }

  async failPlayback(message) {
    this.active = false;
    this.playbackFailed = true;
    this.clearEndTimer();
    this.clearCloseTimer();
    this.volumeFadeVersion += 1;
    this.detachPlaybackListeners();
    this.video?.pause();
    await this.restoreAudio();
    this.showRetry(message);
  }

  async finishPlayback(success) {
    if (this.finishPromise) return this.finishPromise;

    const finishTask = (async () => {
      this.clearEndTimer();
      this.clearCloseTimer();
      this.volumeFadeVersion += 1;
      this.detachPlaybackListeners();
      this.video?.pause();
      if (this.video) {
        this.video.muted = true;
        this.video.volume = 0;
        this.video.loop = false;
        this.video.removeAttribute("src");
        this.video.load();
      }
      if (this.overlay) {
        this.overlay.hidden = true;
        this.overlay.setAttribute("aria-hidden", "true");
        this.overlay.classList.remove("is-priming", "is-visible", "is-fading-out");
        this.overlay.style.removeProperty("opacity");
        this.overlay.style.removeProperty("transition");
      }

      this.active = false;
      this.primed = null;
      const playbackSucceeded = Boolean(success && !this.playbackFailed);
      this.playbackFailed = false;
      await this.restoreAudio();

      const resolve = this.resolvePlayback;
      this.resolvePlayback = null;
      if (resolve) resolve(playbackSucceeded);
      if (
        this.previousFocus?.isConnected
        && !this.previousFocus.closest?.("[hidden]")
        && !this.previousFocus.disabled
      ) this.previousFocus.focus({ preventScroll: true });
      this.previousFocus = null;
      this.fadeStarted = false;
      return playbackSucceeded;
    })();

    this.finishPromise = finishTask;
    try {
      return await finishTask;
    } finally {
      if (this.finishPromise === finishTask) this.finishPromise = null;
    }
  }

  stopCurrentMedia() {
    if (!this.video) return;
    this.clearEndTimer();
    this.clearCloseTimer();
    this.volumeFadeVersion += 1;
    this.detachPlaybackListeners();
    this.video.pause();
    this.video.removeAttribute("src");
    this.video.load();
  }

  destroy() {
    this.cancelPrime();
    if (this.active || this.duckId !== null || this.resolvePlayback) {
      void this.finishPlayback(false);
    }
    this.closeButton?.removeEventListener("click", this.onCloseClick);
    this.retryButton?.removeEventListener("click", this.onRetryClick);
    document.removeEventListener("keydown", this.onKeyDown);
    this.stopCurrentMedia();
  }
}
