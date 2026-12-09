import { issueVerificationToken, constantTimeTextEqual } from "../_shared/auth.ts";
import { json, readJson, requireMethod } from "../_shared/http.ts";

Deno.serve(async (request: Request) => {
  const rejection = requireMethod(request);
  if (rejection) return rejection;

  try {
    const body = await readJson(request);
    const code = body.code;
    if (typeof code !== "string" || !code.trim() || code.length > 128) {
      return json(request, { valid: false, error: "Enter the code you were given." }, 400);
    }

    const expected = Deno.env.get("CHRISTMAS_PASSCODE");
    const tokenSecret = Deno.env.get("VERIFICATION_TOKEN_SECRET");
    if (!expected || !tokenSecret) {
      console.error("Required passcode verification secrets are not configured.");
      return json(request, { error: "Verification is not configured yet." }, 503);
    }

    // Compare the submitted string as entered; the passcode is case-sensitive.
    const valid = await constantTimeTextEqual(code.trim(), expected);
    if (!valid) return json(request, { valid: false, error: "That code was not accepted. Please check it and try again." }, 401);

    const token = await issueVerificationToken(tokenSecret);
    return json(request, { valid: true, token, expiresInSeconds: 1800 }, 200);
  } catch (error) {
    console.error("Passcode request failed:", error instanceof Error ? error.message : "Unknown error");
    return json(request, { error: "Could not verify the code. Please try again." }, 400);
  }
});
