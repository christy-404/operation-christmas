import CONFIG from "./config.js";
import { AUDIO_PLAYLISTS, MUSIC_CROSSFADE_MS, MUSIC_END_CROSSFADE_MS } from "./audio-playlists.js";
import { isAssetPlaceholder } from "./utils.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const wait = ms => new Promise(resolve => window.setTimeout(resolve, ms));

export class AudioManager {
  constructor() {
    this.tracks = new Map();
    this.current = null;
    this.currentKey = null;
    this.activePlaylistName = null;
    this.activePlaylist = [];
    this.playlistIndex = -1;
    this.pendingPlaylistStart = null;
    this.muted = true;
    this.volume = 0.28;
    this.duckTokens = new Map();
    this.nextDuckToken = 1;
    this.duckRatio = 1;
    this.transitionVersion = 0;
    this.volumeFadeVersion = 0;
    this.lastSfxAt = new Map();
    this.activeEffects = new Set();
    this.effectContext = null;

    this.toggle = document.querySelector("#audio-toggle");
    this.slider = document.querySelector("#audio-volume");
    if (this.slider) this.volume = clamp(Number(this.slider.value) || 0.28, 0, 1);

    this.toggle?.addEventListener("click", () => this.toggleMusic());
    this.slider?.addEventListener("input", () => {
      this.volume = clamp(Number(this.slider.value) || 0, 0, 1);
      if (this.volume > 0 && this.muted) {
        this.setMuted(false);
        void this.resumeMusic();
      }
      if (this.volume === 0) this.setMuted(true);
      this.applyCurrentVolume();
    });

    this.syncControl();
  }

  getTrack(key) {
    if (this.tracks.has(key)) return this.tracks.get(key);
    const source = CONFIG.audio?.[key];
    if (!source || isAssetPlaceholder(source)) {
      console.warn(`[Christmas Audio] No usable audio path is configured for '${key}'.`);
      return null;
    }

    const track = new Audio(source);
    track.preload = "auto";
    track.loop = false;
    track.volume = 0;
    track.datasetKey = key;
    track.__crossfadeStarted = false;
    track.addEventListener("timeupdate", () => this.onTrackTimeUpdate(track));
    track.addEventListener("ended", () => this.onTrackEnded(track));
    track.addEventListener("error", () => {
      console.warn(`[Christmas Audio] Could not load music track '${key}': ${source}`);
    });
    this.tracks.set(key, track);
    return track;
  }

  hasConfiguredPlaylist(name) {
    return (AUDIO_PLAYLISTS[name] || []).some(key => {
      const source = CONFIG.audio?.[key];
      return source && !isAssetPlaceholder(source);
    });
  }

  getEffectiveVolume() {
    return this.muted ? 0 : clamp(this.volume * this.duckRatio, 0, 1);
  }

  async startEntrance({ fromGesture = false } = {}) {
    // A gesture retry must be allowed to supersede a still-pending autoplay
    // attempt; otherwise startPlaylist can hand the gesture the stale promise.
    if (this.activePlaylistName === "entrance" && this.current && !this.current.paused) return true;

    const wasMuted = this.muted;
    if (wasMuted) this.setMuted(false);
    const started = await this.startPlaylist("entrance", { retry: fromGesture });
    this.lastStartFailure = !started;
    if (!started && wasMuted) this.setMuted(true);
    return started;
  }

  async startMain() {
    // Preserve an intentional mute. If an audible handoff is rejected, restore
    // the truthful muted state so the visitor can retry from the music control.
    const visitorWantsMusic = !this.muted;
    const started = await this.startPlaylist("main");
    this.lastStartFailure = visitorWantsMusic && !started;
    if (this.lastStartFailure) this.setMuted(true);
    return started;
  }

  async startPlaylist(name, { retry = false } = {}) {
    const configured = AUDIO_PLAYLISTS[name];
    if (!configured?.length) {
      console.warn(`[Christmas Audio] Playlist '${name}' is empty or not configured.`);
      return false;
    }

    const validKeys = configured.filter(key => {
      const source = CONFIG.audio?.[key];
      if (!source || isAssetPlaceholder(source)) {
        console.warn(`[Christmas Audio] Playlist '${name}' references missing CONFIG.audio.${key}.`);
        return false;
      }
      return true;
    });

    if (!validKeys.length) {
      console.warn(`[Christmas Audio] Playlist '${name}' has no usable tracks.`);
      return false;
    }

    if (this.activePlaylistName === name && this.current && !this.current.paused) return true;
    if (this.pendingPlaylistStart?.name === name) {
      if (!retry) return this.pendingPlaylistStart.promise;
      // Invalidate the autoplay attempt so its eventual result cannot replace
      // or pause the newer gesture-authorized attempt.
      this.transitionVersion += 1;
      this.pendingPlaylistStart = null;
    }
    this.activePlaylistName = name;
    this.activePlaylist = validKeys;
    this.playlistIndex = -1;
    const promise = this.playTrackAt(0, this.current ? MUSIC_CROSSFADE_MS : 650);
    this.pendingPlaylistStart = { name, promise };
    try {
      return await promise;
    } finally {
      if (this.pendingPlaylistStart?.promise === promise) this.pendingPlaylistStart = null;
    }
  }

  async playTrackAt(requestedIndex, crossfadeMs = MUSIC_CROSSFADE_MS, failedAttempts = 0) {
    if (this.muted || !this.activePlaylist.length) return false;
    if (failedAttempts >= this.activePlaylist.length) {
      console.error(`[Christmas Audio] Every track in '${this.activePlaylistName}' failed to play.`);
      return false;
    }

    const index = ((requestedIndex % this.activePlaylist.length) + this.activePlaylist.length) % this.activePlaylist.length;
    const key = this.activePlaylist[index];
    const next = this.getTrack(key);
    if (!next) return this.playTrackAt(index + 1, crossfadeMs, failedAttempts + 1);
    // A one-song playlist must still repeat. Multi-song playlists are advanced
    // manually so we can crossfade each transition.
    next.loop = this.activePlaylist.length === 1;
    if (next === this.current) {
      this.playlistIndex = index;
      try {
        await next.play();
        this.applyCurrentVolume();
        return true;
      } catch (error) {
        console.warn(`[Christmas Audio] Could not resume '${key}':`, error?.message || error);
        return false;
      }
    }

    const previous = this.current;
    const version = ++this.transitionVersion;
    next.__crossfadeStarted = false;
    next.volume = 0;
    try {
      next.currentTime = 0;
      // Call play immediately; on entrance this method is reached within the
      // visitor's click/tap gesture, avoiding unnecessary autoplay blocking.
      await next.play();
    } catch (error) {
      // Do not let an invalidated autoplay attempt advance the playlist after
      // a newer user-gesture retry has taken over.
      if (version !== this.transitionVersion) return false;
      console.warn(`[Christmas Audio] Track '${key}' could not play:`, error?.message || error);
      return this.playTrackAt(index + 1, crossfadeMs, failedAttempts + 1);
    }

    if (version !== this.transitionVersion || this.muted) {
      next.pause();
      next.volume = 0;
      return false;
    }

    this.current = next;
    this.currentKey = key;
    this.playlistIndex = index;
    const steps = Math.max(1, Math.ceil(crossfadeMs / 40));

    for (let step = 1; step <= steps; step += 1) {
      if (version !== this.transitionVersion || this.muted) return false;
      const progress = step / steps;
      const target = this.getEffectiveVolume();
      next.volume = clamp(target * progress, 0, 1);
      if (previous && previous !== next) previous.volume = clamp(target * (1 - progress), 0, 1);
      await wait(crossfadeMs / steps);
    }

    if (previous && previous !== next) {
      previous.pause();
      try { previous.currentTime = 0; } catch { /* Some media may not be seekable yet. */ }
      previous.volume = 0;
    }
    next.volume = this.getEffectiveVolume();
    return true;
  }

  onTrackTimeUpdate(track) {
    if (track !== this.current || this.activePlaylist.length < 2 || track.__crossfadeStarted) return;
    if (!Number.isFinite(track.duration) || track.duration <= 0) return;
    const remaining = track.duration - track.currentTime;
    const triggerAt = Math.min(1.6, Math.max(0.45, track.duration * 0.12));
    if (remaining <= triggerAt) {
      track.__crossfadeStarted = true;
      void this.playTrackAt(this.playlistIndex + 1, MUSIC_END_CROSSFADE_MS);
    }
  }

  onTrackEnded(track) {
    if (track !== this.current) return;
    if (this.activePlaylist.length === 1) {
      // Defensive fallback for browsers that ignore the media element's loop
      // flag or when the track ended before the flag was applied.
      void this.playTrackAt(0, 250);
      return;
    }
    if (!track.__crossfadeStarted) {
      track.__crossfadeStarted = true;
      void this.playTrackAt(this.playlistIndex + 1, 500);
    }
  }

  beginDucking(ratio = 0.4) {
    const id = this.nextDuckToken++;
    this.duckTokens.set(id, clamp(ratio, 0, 1));
    this.updateDuckRatio();
    return { id, ready: this.fadeCurrentVolume(320) };
  }

  async endDucking(id) {
    if (!this.duckTokens.has(id)) return;
    this.duckTokens.delete(id);
    this.updateDuckRatio();
    await this.fadeCurrentVolume(420);
  }

  updateDuckRatio() {
    this.duckRatio = this.duckTokens.size
      ? Math.min(...this.duckTokens.values())
      : 1;
  }

  async fadeCurrentVolume(durationMs = 350) {
    const track = this.current;
    if (!track) return;
    const version = ++this.volumeFadeVersion;
    const start = track.volume;
    const target = this.getEffectiveVolume();
    const steps = Math.max(1, Math.ceil(durationMs / 35));
    for (let step = 1; step <= steps; step += 1) {
      if (version !== this.volumeFadeVersion || track !== this.current) return;
      const progress = step / steps;
      track.volume = clamp(start + (target - start) * progress, 0, 1);
      await wait(durationMs / steps);
    }
    track.volume = target;
  }

  applyCurrentVolume() {
    if (!this.current) return;
    this.volumeFadeVersion += 1;
    this.current.volume = this.getEffectiveVolume();
  }

  async resumeMusic() {
    if (this.muted) return false;
    let started = false;
    if (!this.current || !this.activePlaylist.includes(this.currentKey)) {
      started = await this.startPlaylist(this.activePlaylistName || "main");
    } else {
      try {
        await this.current.play();
        this.applyCurrentVolume();
        started = true;
      } catch (error) {
        console.warn("[Christmas Audio] Music could not resume:", error?.message || error);
      }
    }

    this.lastStartFailure = !started;
    if (!started) this.setMuted(true);
    return started;
  }

  async toggleMusic() {
    if (this.muted) {
      this.setMuted(false);
      await this.resumeMusic();
    } else {
      this.setMuted(true);
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
    this.transitionVersion += 1;
    this.volumeFadeVersion += 1;

    if (this.muted) {
      for (const track of this.tracks.values()) {
        track.pause();
        track.volume = 0;
      }
    }
    for (const effect of this.activeEffects) {
      effect.volume = this.muted ? 0 : (effect.__baseVolume ?? effect.volume);
    }
    this.syncControl();
  }

  syncControl() {
    if (!this.toggle) return;
    this.toggle.setAttribute("aria-pressed", String(!this.muted));
    this.toggle.setAttribute("aria-label", this.muted ? "Turn music on" : "Mute music");
    this.toggle.textContent = this.muted ? "♫" : "♪";
  }

  getEffectContext() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return null;
    if (!this.effectContext) {
      try { this.effectContext = new AudioContextConstructor(); }
      catch (error) {
        console.info("[Christmas Audio] Web Audio effects are unavailable:", error?.message || error);
        return null;
      }
    }
    if (this.effectContext.state === "suspended") {
      this.effectContext.resume().catch(error => {
        console.info("[Christmas Audio] Could not resume sound effects:", error?.message || error);
      });
    }
    return this.effectContext;
  }

  playVerificationTick() {
    if (this.muted) return false;
    const context = this.getEffectContext();
    if (!context) return this.playSfx("click");
    try {
      const now = context.currentTime;
      const master = context.createGain();
      master.gain.setValueAtTime(clamp(this.volume + 0.12, 0.05, 0.7), now);
      master.connect(context.destination);
      [1046.5, 1568].forEach((frequency, index) => {
        const oscillator = context.createOscillator();
        const envelope = context.createGain();
        const endAt = now + 0.15 + index * 0.035;
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(frequency, now);
        envelope.gain.setValueAtTime(0.0001, now);
        envelope.gain.exponentialRampToValueAtTime(index === 0 ? 0.65 : 0.32, now + 0.008);
        envelope.gain.exponentialRampToValueAtTime(0.0001, endAt);
        oscillator.connect(envelope);
        envelope.connect(master);
        oscillator.addEventListener("ended", () => {
          oscillator.disconnect();
          envelope.disconnect();
        }, { once: true });
        oscillator.start(now);
        oscillator.stop(endAt + 0.01);
      });
      window.setTimeout(() => master.disconnect(), 350);
      return true;
    } catch (error) {
      console.info("[Christmas Audio] Verification tick could not play:", error?.message || error);
      return false;
    }
  }

  playVerificationWhoosh() {
    if (this.muted) return false;
    const context = this.getEffectContext();
    if (!context) return this.playSfx("whoosh");
    try {
      const duration = 0.86;
      const frameCount = Math.max(1, Math.floor(context.sampleRate * duration));
      const buffer = context.createBuffer(1, frameCount, context.sampleRate);
      const samples = buffer.getChannelData(0);
      for (let index = 0; index < frameCount; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / frameCount);
      }
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      const envelope = context.createGain();
      const now = context.currentTime;
      const peak = clamp(this.volume + 0.16, 0.08, 0.72);
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(260, now);
      filter.frequency.exponentialRampToValueAtTime(3600, now + 0.48);
      filter.frequency.exponentialRampToValueAtTime(650, now + duration);
      filter.Q.setValueAtTime(0.7, now);
      envelope.gain.setValueAtTime(0.0001, now);
      envelope.gain.exponentialRampToValueAtTime(peak, now + 0.13);
      envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      source.connect(filter);
      filter.connect(envelope);
      envelope.connect(context.destination);
      source.addEventListener("ended", () => {
        source.disconnect(); filter.disconnect(); envelope.disconnect();
      }, { once: true });
      source.start(now);
      source.stop(now + duration + 0.02);
      return true;
    } catch (error) {
      console.info("[Christmas Audio] Verification whoosh could not play:", error?.message || error);
      return false;
    }
  }

  
  async playSfx(key, { durationMs = 0 } = {}) {
    const source = CONFIG.audio?.[key];

    if (this.muted || !source || isAssetPlaceholder(source)) {
      console.warn(`[Christmas Audio] Sound effect '${key}' is not configured.`);
      return false;
    }

    const now = Date.now();
    if (now - (this.lastSfxAt.get(key) || 0) < 180) return false;
    this.lastSfxAt.set(key, now);

    const effect = new Audio(source);
    effect.preload = "auto";
    effect.__baseVolume = clamp(this.volume + 0.12, 0.05, 0.9);
    effect.volume = this.muted ? 0 : effect.__baseVolume;

    this.activeEffects.add(effect);
    document.body.classList.add("sound-reactive");
    window.setTimeout(() => document.body.classList.remove("sound-reactive"), 300);

    let stopTimer = null;

    try {
      await effect.play();

      const completed = await new Promise(resolve => {
        let settled = false;

        const finish = result => {
          if (settled) return;
          settled = true;

          if (stopTimer !== null) {
            window.clearTimeout(stopTimer);
          }

          resolve(result);
        };

        effect.addEventListener("ended", () => finish(true), { once: true });
        effect.addEventListener("error", () => finish(false), { once: true });

        if (Number.isFinite(durationMs) && durationMs > 0) {
          stopTimer = window.setTimeout(() => {
            effect.pause();
            finish(true);
          }, durationMs);
        }
      });

      return completed;

    } catch (error) {
      console.info(
        `[Christmas Audio] '${key}' effect could not play:`,
        error?.message || error
      );
      return false;

    } finally {
      if (stopTimer !== null) {
        window.clearTimeout(stopTimer);
      }

      this.activeEffects.delete(effect);
      effect.pause();
      effect.removeAttribute("src");
      effect.load();
    }
  }


  async playDuckedSfx(key, ratio = 0.4) {
    // Begin the effect immediately inside the visitor's click gesture. The
    // background fades down at the same time and returns after the effect ends.
    const duck = this.beginDucking(ratio);
    const effectPromise = this.playSfx(key);
    try {
      await duck.ready;
      return await effectPromise;
    } finally {
      await this.endDucking(duck.id);
    }
  }

  destroy() {
    this.transitionVersion += 1;
    this.volumeFadeVersion += 1;
    for (const track of this.tracks.values()) {
      track.pause();
      track.removeAttribute("src");
      track.load();
    }
    for (const effect of this.activeEffects) {
      effect.pause();
      effect.removeAttribute("src");
      effect.load();
    }
    this.tracks.clear();
    this.activeEffects.clear();
    this.current = null;
    if (this.effectContext && this.effectContext.state !== "closed") {
      this.effectContext.close().catch(() => {});
    }
    this.effectContext = null;
  }
}
