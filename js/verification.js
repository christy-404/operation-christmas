import { verifyPasscode } from "./supabase-client.js";
import { $, setStatus, sleep } from "./utils.js";

const VERIFIED_DELAY_MS = 1200;
const TICK_TO_WHOOSH_MS = 1000;
const WHOOSH_LEAD_IN_MS = 350;

/**
 * Begin muted video playback synchronously from the ENTER submit gesture.
 * Chrome is much more likely to allow the later audible reveal when this same
 * video element has already been playing as a muted, user-initiated element.
 */
function primeCountdownVideoFromClick() {
  const video = $("#countdown-video");
  if (!video) return null;

  try {
    video.pause();
    video.preload = "auto";
    video.loop = true;
    video.controls = false;
    video.playsInline = true;
    video.muted = true;
    video.volume = 0;
    video.style.opacity = "1";

    try { video.currentTime = 0; } catch { /* Metadata may not be ready yet. */ }

    video.dataset.christmasPrime = "starting";
    const playAttempt = video.play();
    video.__christmasPrimePromise = Promise.resolve(playAttempt)
      .then(() => {
        video.dataset.christmasPrime = "ready";
        return true;
      })
      .catch(error => {
        video.dataset.christmasPrime = "failed";
        console.warn(
          "[Christmas Verification] Muted video pre-start failed:",
          error?.message || error
        );
        return false;
      });

    return video;
  } catch (error) {
    video.dataset.christmasPrime = "failed";
    console.warn(
      "[Christmas Verification] Could not prepare the countdown video:",
      error?.message || error
    );
    return video;
  }
}

function cancelCountdownVideoPrime(video) {
  if (!video) return;

  video.pause();
  video.loop = false;
  video.muted = true;
  video.volume = 0;
  try { video.currentTime = 0; } catch { /* Ignore an early reset. */ }
  delete video.__christmasPrimePromise;
  delete video.dataset.christmasPrime;
}

export function initVerification(onVerified, audio) {
  const form = $("#passcode-form");
  const input = $("#passcode-input");
  const button = $("#passcode-submit");
  const status = $("#passcode-status");
  if (!form || !input || !button) return;

  let sending = false;

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (sending) return;

    const code = input.value.trim();
    if (!code) {
      status?.classList.remove("is-verified");
      setStatus(status, "Please enter the code you were given.", "error");
      input.focus();
      return;
    }

    sending = true;
    button.disabled = true;
    const previousLabel = button.textContent;
    const verificationStartedAt = performance.now();
    let primedVideo = null;

    status?.classList.remove("is-verified");
    button.textContent = "Checking…";
    setStatus(status, "Checking your code…", "info");

    // Unlock media synchronously from the submit gesture before any network
    // await, then start the entrance playlist and prime the reveal MP4.
    audio?.unlockFromGesture?.();
    primedVideo = primeCountdownVideoFromClick();
    void audio?.startEntrance?.();

    try {
      const result = await verifyPasscode(code);
      if (!result.valid || !result.token) {
        throw new Error("That code was not accepted. Please check it and try again.");
      }

      const elapsed = performance.now() - verificationStartedAt;
      await sleep(Math.max(0, VERIFIED_DELAY_MS - elapsed));

      input.value = "";
      button.textContent = "Verified ✓";
      setStatus(status, "✓ VERIFIED", "success");
      status?.classList.add("is-verified");
      await audio?.playVerificationTick?.();

      await sleep(TICK_TO_WHOOSH_MS);
      button.textContent = "Opening…";
      await audio?.playVerificationWhoosh?.();

      await sleep(WHOOSH_LEAD_IN_MS);
      await onVerified(result.token);
    } catch (error) {
      cancelCountdownVideoPrime(primedVideo);
      status?.classList.remove("is-verified");
      const message = error?.status === 401
        ? "That code was not accepted. Please check it and try again."
        : error?.message;
      setStatus(
        status,
        message || "Could not verify the code. Check your connection and try again.",
        "error"
      );
      void audio?.playSfx?.("error", { durationMs: 1200 });
    } finally {
      sending = false;
      button.disabled = false;
      button.textContent = previousLabel;
    }
  });
}
