import { $, announce, toast } from "./utils.js";
import { NewspaperCarousel } from "./carousel.js";
import { Snowfall } from "./snowfall.js";
import { ChristmasCountdown } from "./countdown.js";
import { AudioManager } from "./audio.js";
import { MediaPlayer } from "./media-player.js";
import { initDeviceLayout } from "./device-layout.js";
import { initVerification } from "./verification.js";
import { runReveal } from "./reveal.js";
import { initMain } from "./main.js";

let verifiedToken = null;
let mainInstance = null;
let revealStarted = false;
let carousel;
let snowfall;
let countdown;
let audio;
let mediaPlayer;
let deviceLayoutCleanup;
let entranceMusicRequested = false;
let entranceMusicStarting = false;
let entranceMusicGestureRetrying = false;

async function requestEntranceMusic(event) {
  const fromGesture = event?.isTrusted === true;
  if (!audio || entranceMusicRequested) return;
  // A real user gesture must not be discarded just because the page-load
  // autoplay attempt is still awaiting the browser's play() result.
  if (fromGesture) {
    if (entranceMusicGestureRetrying) return;
    entranceMusicGestureRetrying = true;
  } else {
    if (entranceMusicStarting) return;
    entranceMusicStarting = true;
  }

  try {
    const played = await audio.startEntrance({ fromGesture });
    if (played) {
      entranceMusicRequested = true;
      document.removeEventListener("pointerdown", requestEntranceMusic, true);
      document.removeEventListener("keydown", requestEntranceMusic, true);
    } else {
      console.info("[Christmas Audio] Entrance music is waiting for browser permission or a user gesture.");
    }
  } catch (error) {
    console.warn("[Christmas Audio] Entrance playlist could not start:", error?.message || error);
  } finally {
    if (fromGesture) entranceMusicGestureRetrying = false;
    else entranceMusicStarting = false;
  }
}

function initEntrance() {
  carousel = new NewspaperCarousel($("#newspaper-carousel"));
  snowfall = new Snowfall($("#snowfall-canvas"));
  countdown = new ChristmasCountdown();

  const stamp = $("#secret-stamp");
  let stampCount = 0;
  stamp?.addEventListener("click", () => {
    stampCount += 1;
    const messages = ["A tiny North Pole secret!", "Special delivery confirmed.", "The elves say hello!", "You found every stamp secret."];
    toast(messages[Math.min(stampCount - 1, messages.length - 1)]);
    void audio?.playSfx("click");
  });

  // Try autoplay on page open for browsers/settings that permit it. If blocked,
  // keep retrying on real user gestures; do not consume the first retry attempt.
  void requestEntranceMusic();
  document.addEventListener("pointerdown", requestEntranceMusic, { capture: true });
  document.addEventListener("keydown", requestEntranceMusic, { capture: true });
  initVerification(handleVerified, audio);
}

async function handleVerified(token, previewOnly = false) {
  if (revealStarted) return;
  revealStarted = true;
  verifiedToken = token;
  const entrance = $("#entrance");
  const main = $("#main-experience");
  const reveal = $("#reveal");

  carousel?.destroy();
  countdown?.destroy();
  document.documentElement.dataset.phase = "main";

  // Show the reveal overlay in the same task as the page swap so the main
  // experience cannot flash underneath during initialisation.
  if (reveal) reveal.hidden = false;
  if (entrance) entrance.hidden = true;
  if (main) main.hidden = false;
  const previousScrollBehavior = document.documentElement.style.scrollBehavior;
  document.documentElement.style.scrollBehavior = "auto";
  window.scrollTo(0, 0);
  document.documentElement.style.scrollBehavior = previousScrollBehavior;

  const transitionPromise = runReveal(audio);
  try {
    mainInstance = await initMain(verifiedToken, audio, mediaPlayer, { previewOnly });
  } catch (error) {
    console.error("Main experience initialisation failed:", error);
    toast("The main page opened, but one feature could not start. Please refresh and try again.");
  }

  await transitionPromise;
  // This crossfades from the entrance playlist into the separate main playlist.
  const mainMusicStarted = await audio?.startMain();
  if (audio && !mainMusicStarted && audio.lastStartFailure) {
    toast("Your browser paused the next playlist. Tap the music button once to start it.");
  }
  announce("Christmas experience opened.");
  if (reveal) reveal.hidden = true;
}

function isLocalPreviewRequested() {
  const localHosts = new Set(["localhost", "127.0.0.1", "[::1]"]);
  return localHosts.has(window.location.hostname)
    && new URLSearchParams(window.location.search).get("preview") === "1";
}

function boot() {
  deviceLayoutCleanup = initDeviceLayout();
  audio = new AudioManager();
  mediaPlayer = new MediaPlayer(audio);
  initEntrance();

  const previewButton = $("#local-preview-button");
  const localPreview = isLocalPreviewRequested();
  if (previewButton) previewButton.hidden = !localPreview;
  previewButton?.addEventListener("click", () => {
    if (isLocalPreviewRequested()) handleVerified(null, true);
  });

  window.addEventListener("pagehide", () => {
    carousel?.destroy();
    snowfall?.destroy();
    countdown?.destroy();
    mainInstance?.destroy?.();
    mediaPlayer?.destroy?.();
    audio?.destroy();
    deviceLayoutCleanup?.();
  }, { once: true });
  document.documentElement.dataset.phase = "entrance";
}

document.addEventListener("DOMContentLoaded", boot, { once: true });
