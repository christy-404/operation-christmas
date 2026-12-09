
import CONFIG from "./config.js";
import { $, safeText } from "./utils.js";

export function initCard(audio) {
  const button = $("#envelope-button");
  const card = $("#greeting-card");
  const instruction = $("#card-instruction");
  const note = $("#personal-note");
  const signature = $("#card-signature");

  const finalCopy = $("#final-copy");
  const finalSignature = $("#final-signature");

  // Populate Christmas greeting card
  if (note) {
    note.textContent = safeText(
      CONFIG.content.message,
      "Merry Christmas! Wishing you a wonderful holiday season."
    );
  }

  if (signature) {
    signature.textContent = safeText(
      CONFIG.content.signature,
      "Your Christmas Friend"
    );
  }

  // Populate final message
  if (finalCopy) {
    finalCopy.textContent = safeText(
      CONFIG.content.finalMessage,
      "Wishing you a wonderful Christmas and a Happy New Year!"
    );
  }

  if (finalSignature) {
    finalSignature.textContent = safeText(
      CONFIG.content.finalSignature,
      "Merry Christmas!"
    );
  }

  if (!button || !card) return;

  button.addEventListener("click", () => {
    const isOpening = button.getAttribute("aria-expanded") !== "true";

    button.setAttribute("aria-expanded", String(isOpening));
    button.classList.toggle("is-open", isOpening);
    card.hidden = !isOpening;

    if (instruction) {
      instruction.textContent = isOpening
        ? "Your card is open."
        : "Tap the envelope to open your card.";
    }

    if (isOpening) {
      // Play only the opening 1.5 seconds of the envelope-folding sound.
      void audio?.playSfx("envelope", { durationMs: 1500 });
    }
  });
}
