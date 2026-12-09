export const $ = (selector, root = document) => root.querySelector(selector);
export const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

export function announce(message, politeness = "polite") {
  const region = $("#live-region");
  if (!region) return;
  region.setAttribute("aria-live", politeness);
  region.textContent = "";
  window.setTimeout(() => { region.textContent = String(message); }, 20);
}

export function setStatus(element, message, kind = "info") {
  if (!element) return;
  element.textContent = message;
  element.dataset.kind = kind;
}

export function toast(message) {
  const region = $("#toast-region");
  if (!region) return;
  const item = document.createElement("div");
  item.className = "toast";
  item.textContent = message;
  region.append(item);
  window.setTimeout(() => item.remove(), 4200);
}

export function sleep(ms) { return new Promise(resolve => window.setTimeout(resolve, ms)); }

export function isPlaceholder(value) {
  return typeof value !== "string" || !value.trim() || value.includes("[SUPABASE_") || value.includes("[SERVER_");
}

export function isAssetPlaceholder(value) {
  return typeof value !== "string" || value.includes("[") || value.includes("]");
}

export function safeText(value, fallback = "") {
  if (typeof value !== "string" || !value.trim() || value.includes("[")) return fallback;
  return value.trim();
}

export function validateImageFile(file, maxBytes) {
  const allowed = new Set(["image/jpeg", "image/png", "image/webp"]);
  if (!file) return { valid: false, error: "Choose an image first." };
  if (!allowed.has(file.type)) return { valid: false, error: "Use a JPEG, PNG or WebP image." };
  if (file.size <= 0 || file.size > maxBytes) return { valid: false, error: `The image must be smaller than ${Math.round(maxBytes / 1024 / 1024)} MB.` };
  return { valid: true, error: "" };
}

export function formatBytes(bytes) { return `${(bytes / (1024 * 1024)).toFixed(1)} MB`; }

export function focusableElements(root) {
  return $$('a[href],button:not(:disabled),input:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])', root)
    .filter(el => !el.hidden && el.getAttribute("aria-hidden") !== "true");
}
