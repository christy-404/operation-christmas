import CONFIG from "./config.js";
import { submitTimeCapsule } from "./supabase-client.js";
import { $, setStatus, isAssetPlaceholder } from "./utils.js";

export function initTimeCapsule(token, audio, mediaPlayer) {
  const form = $("#capsule-form");
  const input = $("#capsule-message");
  const counter = $("#capsule-counter");
  const button = $("#capsule-submit");
  const status = $("#capsule-status");
  const success = $("#capsule-success");
  const shape = $(".capsule-shape");
  const max = CONFIG.limits.capsuleCharacters;
  if (input) input.maxLength = max;

  input?.addEventListener("input", () => {
    if (counter) counter.textContent = `${input.value.length} / ${max}`;
  });

  form?.addEventListener("submit", async event => {
    event.preventDefault();
    const message = input?.value.trim() || "";
    if (!message) {
      setStatus(status, "Write a short message before sealing the capsule.", "error");
      input?.focus();
      return;
    }
    if (message.length > max) {
      setStatus(status, `Keep the message under ${max} characters.`, "error");
      return;
    }

    button.disabled = true;
    input.disabled = true;
    setStatus(status, "Sealing your message…", "info");
    shape?.classList.add("is-sealing");

    // Prime the video first while the submit tap is still a fresh user gesture.
    // It remains muted and invisible until the server confirms the capsule save.
    const capsuleVideoSource = CONFIG.video?.timeCapsule;
    // Prime from the actual submit tap so the video can play automatically
    // after the server confirms the message, including on mobile Safari.
    const hasCapsuleVideo = !isAssetPlaceholder(capsuleVideoSource);
    const videoPrimed = hasCapsuleVideo
      && Boolean(mediaPlayer?.primeVideo(capsuleVideoSource));
    if (!hasCapsuleVideo) {
      console.warn("[Christmas Time Capsule] Set CONFIG.video.timeCapsule to the supplied burial MP4.");
    }

    try {
      await submitTimeCapsule(message, token);
    } catch (error) {
      if (videoPrimed) mediaPlayer?.cancelPrime?.();
      setStatus(status, error.message || "The message could not be saved. Please try again.", "error");
      input.disabled = false;
      button.disabled = false;
      shape?.classList.remove("is-sealing");
      return;
    }

    form.hidden = true;
    const successCopy = success?.querySelector("p");
    if (success) {
      success.hidden = false;
      success.classList.add("is-revealing");
    }
    setStatus(status, "Your message has been sealed.", "success");

    try {
      let played = false;
      if (videoPrimed) {
        // Reveal the already-started video only after the save succeeds. The
        // shared player handles the video fade, music ducking and cleanup.
        played = await mediaPlayer.playPrimedVideo();
      } else if (hasCapsuleVideo && mediaPlayer) {
        // Graceful fallback for browsers that refused the muted prime.
        played = await mediaPlayer.playVideo(capsuleVideoSource);
      }

      if (played) {
        void audio?.playSfx("success", { durationMs: 1400 });
      } else if (successCopy) {
        successCopy.textContent = hasCapsuleVideo
          ? "Your message has been sealed. The video could not start automatically; use the Play video prompt if it appears."
          : "Your message has been saved. Add the time-capsule MP4 path in js/config.js to enable its video.";
      }
    } catch (error) {
      console.warn("[Christmas Time Capsule] The message saved, but its video could not start:", error?.message || error);
      if (successCopy) {
        successCopy.textContent = "Your message has been sealed, but the video could not start. You can still enjoy the rest of the page.";
      }
    }
  });
}
