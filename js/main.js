import CONFIG from "./config.js";
import { $, isAssetPlaceholder, setStatus } from "./utils.js";
import { initNavigation } from "./navigation.js";
import { initCard } from "./card.js";
import { initSurprises } from "./surprises.js";
import { initTimeCapsule } from "./time-capsule.js";

export async function initMain(token, audio, mediaPlayer, { previewOnly = false } = {}) {
  const navigationCleanup = initNavigation(
    () => audio?.playSfx("navigation"),
    () => audio?.playSfx("switch", { durationMs: 350 })
  );
  initCard(audio);
  initSurprises(audio, mediaPlayer);

  if (previewOnly) {
    setStatus($("#capsule-status"), "Local preview only — messages are not saved. Configure Supabase to enable submissions.", "info");
    const capsuleInput = $("#capsule-message");
    const capsuleButton = $("#capsule-submit");
    const capsuleCounter = $("#capsule-counter");
    if (capsuleInput && capsuleCounter) {
      capsuleInput.addEventListener("input", () => {
        capsuleCounter.textContent = `${capsuleInput.value.length} / ${CONFIG.limits.capsuleCharacters}`;
      });
    }
    if (capsuleButton) capsuleButton.disabled = true;
  } else {
    initTimeCapsule(token, audio, mediaPlayer);
  }

  const audioControls = $("#audio-controls");
  const hasConfiguredSound = Object.values(CONFIG.audio || {}).some(path => path && !isAssetPlaceholder(path));
  if (audioControls) audioControls.hidden = !hasConfiguredSound;

  return { destroy() { navigationCleanup?.(); } };
}
