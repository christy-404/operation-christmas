import CONFIG from "./config.js";
import { isPlaceholder } from "./utils.js";

function assertConfigured() {
  if (isPlaceholder(CONFIG.supabase.url) || isPlaceholder(CONFIG.supabase.anonKey)) {
    throw new Error("Supabase is not configured yet. Add your project URL and publishable key in js/config.js.");
  }
}

export async function callFunction(functionName, { token = null, json = null, formData = null } = {}) {
  assertConfigured();
  const headers = { apikey: CONFIG.supabase.anonKey };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers["Content-Type"] = "application/json";

  const response = await fetch(`${CONFIG.supabase.url.replace(/\/$/, "")}/functions/v1/${functionName}`, {
    method: "POST",
    headers,
    body: formData || (json ? JSON.stringify(json) : undefined)
  });
  let data;
  try { data = await response.json(); } catch { data = {}; }
  if (!response.ok) {
    const error = new Error(data.error || `Request failed (${response.status}).`);
    error.status = response.status;
    error.data = data;
    throw error;
  }
  return data;
}

export function verifyPasscode(code) {
  return callFunction(CONFIG.supabase.functions.verifyPasscode, { json: { code } });
}


export function submitTimeCapsule(message, token) {
  return callFunction(CONFIG.supabase.functions.submitTimeCapsule, { token, json: { message } });
}
