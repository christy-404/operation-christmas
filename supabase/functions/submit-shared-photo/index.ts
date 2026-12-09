import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { hasValidVerification } from "../_shared/auth.ts";
import { getAdminConfig, json, requireMethod } from "../_shared/http.ts";

const BUCKET = "christmas-photos";
const MAX_BYTES = 5 * 1024 * 1024;

function detectImage(bytes: Uint8Array, mime: string): string | null {
  if (mime === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (mime === "image/png" && bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10") return "png";
  if (mime === "image/webp" && String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP") return "webp";
  return null;
}

async function signedPhoto(admin: ReturnType<typeof createClient>, record: any) {
  const { data, error } = await admin.storage.from(BUCKET).createSignedUrl(record.storage_path, 15 * 60);
  if (error || !data?.signedUrl) throw new Error("Could not create a temporary photo link.");
  return { fileName: record.file_name, acceptedAt: record.accepted_at, signedUrl: data.signedUrl, expiresInSeconds: 900 };
}

Deno.serve(async (request: Request) => {
  const rejection = requireMethod(request);
  if (rejection) return rejection;
  if (!(await hasValidVerification(request))) return json(request, { error: "Your verification has expired. Enter the code again." }, 401);

  let admin: ReturnType<typeof createClient> | null = null;
  let uploadedPath: string | null = null;

  try {
    const config = getAdminConfig();
    admin = createClient(config.url, config.key, { auth: { persistSession: false, autoRefreshToken: false } });
    const existingResult = await admin.from("shared_photos").select("singleton_id,storage_path,file_name,accepted_at").eq("singleton_id", 1).maybeSingle();
    if (existingResult.error) throw existingResult.error;
    if (existingResult.data) return json(request, { alreadySubmitted: true, photo: await signedPhoto(admin, existingResult.data) });

    const contentType = request.headers.get("content-type") || "";
    if (!contentType.toLowerCase().includes("multipart/form-data")) return json(request, { error: "Submit the image as a multipart form upload." }, 400);
    const form = await request.formData();
    const file = form.get("photo");
    if (!(file instanceof File)) return json(request, { error: "Choose an image file first." }, 400);
    if (file.size <= 0 || file.size > MAX_BYTES) return json(request, { error: "The image must be smaller than 5 MB." }, 400);

    const bytes = new Uint8Array(await file.arrayBuffer());
    const extension = detectImage(bytes, file.type);
    if (!extension) return json(request, { error: "The file must be a valid JPEG, PNG or WebP image." }, 400);

    uploadedPath = `accepted/${crypto.randomUUID()}.${extension}`;
    const upload = await admin.storage.from(BUCKET).upload(uploadedPath, bytes, {
      contentType: file.type,
      upsert: false,
      cacheControl: "3600"
    });
    if (upload.error) throw upload.error;

    const safeName = `shared-photo.${extension}`;
    const inserted = await admin.from("shared_photos").insert({
      singleton_id: 1,
      storage_path: uploadedPath,
      file_name: safeName,
      file_size: file.size,
      mime_type: file.type
    }).select("singleton_id,storage_path,file_name,accepted_at").single();

    if (inserted.error) {
      // A concurrent request may have won the singleton constraint. Remove this request's object.
      await admin.storage.from(BUCKET).remove([uploadedPath]);
      uploadedPath = null;
      if (inserted.error.code === "23505") {
        const winner = await admin.from("shared_photos").select("singleton_id,storage_path,file_name,accepted_at").eq("singleton_id", 1).maybeSingle();
        if (winner.error) throw winner.error;
        if (winner.data) return json(request, { alreadySubmitted: true, photo: await signedPhoto(admin, winner.data) });
      }
      throw inserted.error;
    }

    uploadedPath = null; // The database record now owns this object path.
    return json(request, { success: true, alreadySubmitted: false, photo: await signedPhoto(admin, inserted.data) });
  } catch (error) {
    if (uploadedPath && admin) {
      const cleanup = await admin.storage.from(BUCKET).remove([uploadedPath]);
      if (cleanup.error) console.error("Photo object cleanup failed; owner review may be required:", cleanup.error.message);
    }
    console.error("Shared-photo submission failed:", error instanceof Error ? error.message : "Unknown error");
    return json(request, { error: "The photo could not be saved. Please try again later." }, 500);
  }
});
