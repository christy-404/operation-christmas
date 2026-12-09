import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hasValidVerification } from "../_shared/auth.ts";
import { getAdminConfig, json, requireMethod } from "../_shared/http.ts";

const BUCKET = "christmas-photos";

Deno.serve(async (request: Request) => {
  const rejection = requireMethod(request);
  if (rejection) return rejection;
  if (!(await hasValidVerification(request))) return json(request, { error: "Your verification has expired. Enter the code again." }, 401);

  try {
    const config = getAdminConfig();
    const admin = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: record, error } = await admin.from("shared_photos")
      .select("singleton_id,storage_path,file_name,accepted_at")
      .eq("singleton_id", 1)
      .maybeSingle();
    if (error) throw error;
    if (!record) return json(request, { exists: false }, 200);

    const { data: signed, error: signError } = await admin.storage.from(BUCKET).createSignedUrl(record.storage_path, 15 * 60);
    if (signError || !signed?.signedUrl) throw new Error("Could not create a temporary photo link.");
    return json(request, {
      exists: true,
      photo: { fileName: record.file_name, acceptedAt: record.accepted_at, signedUrl: signed.signedUrl, expiresInSeconds: 900 }
    }, 200);
  } catch (error) {
    console.error("Shared-photo retrieval failed:", error instanceof Error ? error.message : "Unknown error");
    return json(request, { error: "The shared photo could not be retrieved." }, 500);
  }
});
