import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hasValidVerification } from "../_shared/auth.ts";
import { getAdminConfig, json, readJson, requireMethod } from "../_shared/http.ts";

const MAX_MESSAGE_LENGTH = 500;
const CAPSULE_SINGLETON_ID = 1;

Deno.serve(async (request: Request) => {
  const rejection = requireMethod(request);
  if (rejection) return rejection;
  if (!(await hasValidVerification(request))) return json(request, { error: "Your verification has expired. Enter the code again." }, 401);

  try {
    const body = await readJson(request);
    if (typeof body.message !== "string") return json(request, { error: "Write a message before sealing the capsule." }, 400);
    const message = body.message.trim();
    if (!message) return json(request, { error: "The message cannot be empty." }, 400);
    if (message.length > MAX_MESSAGE_LENGTH) return json(request, { error: `The message must be ${MAX_MESSAGE_LENGTH} characters or fewer.` }, 400);

    const config = getAdminConfig();
    const admin = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } });
    const targetYear = new Date().getFullYear() + 1;

    // The singleton constraint makes this a one-capsule website: only the first
    // successful submission is stored. Later submissions return the existing
    // capsule status without exposing or replacing its message.
    const { data, error } = await admin.from("time_capsules")
      .insert({ singleton_id: CAPSULE_SINGLETON_ID, message, target_year: targetYear })
      .select("id,created_at,target_year")
      .single();

    if (error?.code === "23505") {
      const existing = await admin.from("time_capsules")
        .select("id,created_at,target_year")
        .eq("singleton_id", CAPSULE_SINGLETON_ID)
        .maybeSingle();
      if (existing.error) throw existing.error;
      if (existing.data) {
        return json(request, {
          success: true,
          alreadySubmitted: true,
          message: "A time capsule has already been sealed. It cannot be changed.",
          capsule: { id: existing.data.id, createdAt: existing.data.created_at, targetYear: existing.data.target_year }
        }, 200);
      }
    }
    if (error) throw error;

    return json(request, {
      success: true,
      alreadySubmitted: false,
      message: "Your time capsule has been sealed. It cannot be changed.",
      capsule: { id: data.id, createdAt: data.created_at, targetYear: data.target_year }
    }, 200);
  } catch (error) {
    console.error("Time-capsule submission failed:", error instanceof Error ? error.message : "Unknown error");
    return json(request, { error: "The message could not be saved. Please try again." }, 500);
  }
});
