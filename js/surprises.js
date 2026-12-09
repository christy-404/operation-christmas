import CONFIG from "./config.js";
import { $, toast, isAssetPlaceholder } from "./utils.js";

const STORAGE_KEY = "operation-christmas-discovered-v1";

function readDiscovered() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}"); }
  catch { return {}; }
}

function markDiscovered(name) {
  const state = readDiscovered();
  state[name] = true;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Storage may be disabled. */ }
  const card = document.querySelector(`[data-surprise="${name}"]`);
  if (card) {
    card.classList.add("is-discovered");
    const badge = card.querySelector(".discovered-badge");
    if (badge) badge.hidden = false;
  }
}

function restoreDiscovered() {
  const state = readDiscovered();
  for (const name of ["note", "gift", "star"]) if (state[name]) markDiscovered(name);
}

export function initSurprises(audio, mediaPlayer) {
  const messageButton = $("#message-button");
  const messageOutput = $("#random-message");
  const giftButton = $("#gift-button");
  const giftMessage = $("#gift-message");
  const bonusPanel = $("#bonus-panel");
  const bonusCopy = $("#bonus-copy");
  const videoFallback = $("#video-fallback");
  const easterButton = $("#easter-egg-button");
  const easterOutput = $("#easter-egg-message");
  let lastIndex = -1;
  let giftOpened = false;
  restoreDiscovered();

  messageButton?.addEventListener("click", () => {
    if (!CONFIG.messages?.length || !messageOutput) return;
    let index = Math.floor(Math.random() * CONFIG.messages.length);
    if (CONFIG.messages.length > 1 && index === lastIndex) index = (index + 1) % CONFIG.messages.length;
    lastIndex = index;
    messageOutput.textContent = CONFIG.messages[index];
    markDiscovered("note");
    void audio?.playSfx("sparkle", { durationMs: 1100 });
  });

  giftButton?.addEventListener("click", async () => {
    giftOpened = !giftOpened;
    giftButton.setAttribute("aria-expanded", String(giftOpened));
    if (bonusPanel) bonusPanel.hidden = !giftOpened;
    if (giftMessage) giftMessage.textContent = giftOpened
      ? "A little surprise has been unwrapped."
      : "One small present is waiting to be opened.";
    giftButton.textContent = giftOpened ? "Close the gift" : "Open the gift";
    if (bonusCopy) bonusCopy.textContent = "A little Christmas surprise, just for you.";

    if (!giftOpened) {
      markDiscovered("gift");
      void audio?.playSfx("click");
      return;
    }

    markDiscovered("gift");
    const source = CONFIG.video?.giftSurprise;
    if (isAssetPlaceholder(source)) {
      if (videoFallback) {
        videoFallback.textContent = "The gift video is missing. Check CONFIG.video.giftSurprise and assets/video/christmas-gift-surprise.mp4.";
        videoFallback.hidden = false;
      }
      return;
    }

    if (videoFallback) videoFallback.hidden = true;
    // Start the MP4 directly in the click gesture before a separate sound
    // effect can consume a browser's transient media activation.
    const playback = mediaPlayer?.playVideo(source);
    void audio?.playSfx("gift", { durationMs: 900 });
    const played = await playback;
    if (played === true) {
      // Return the gift card to its closed state after the video overlay fades
      // away, so the visitor is never left on an expanded bonus panel.
      giftOpened = false;
      giftButton.setAttribute("aria-expanded", "false");
      giftButton.textContent = "Open the gift";
      if (bonusPanel) bonusPanel.hidden = true;
      if (giftMessage) giftMessage.textContent = "One small present is waiting to be opened.";
    } else if (played === false && videoFallback) {
      videoFallback.textContent = "The gift video could not play. Check the MP4 path and use the Play video prompt to retry.";
      videoFallback.hidden = false;
    }
  });

  easterButton?.addEventListener("click", async () => {
    if (easterOutput) easterOutput.textContent = "You found the tiny secret: a little North Pole sparkle. Merry Christmas!";
    easterButton.textContent = "Secret found ✓";
    easterButton.disabled = true;
    markDiscovered("star");

    if (audio?.muted) {
      toast("Turn the sound on to hear the North Pole surprise.");
      return;
    }

    const played = await audio?.playDuckedSfx("notification", 0.4, { durationMs: 1700 });
    if (played) {
      void audio?.playSfx("bell", { durationMs: 1500 });
    } else {
      toast("The little sound could not play. Check the browser's sound settings.");
    }
  });
}
