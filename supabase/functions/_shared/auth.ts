import { base64UrlDecode, base64UrlEncode, bearerToken } from "./http.ts";

const encoder = new TextEncoder();

async function signingKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", encoder.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function issueVerificationToken(secret: string, lifetimeSeconds = 30 * 60): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload = { sub: "christmas-visitor", iat: now, exp: now + lifetimeSeconds, nonce: crypto.randomUUID() };
  const payloadPart = base64UrlEncode(encoder.encode(JSON.stringify(payload)));
  const signature = new Uint8Array(await crypto.subtle.sign("HMAC", await signingKey(secret), encoder.encode(payloadPart)));
  return `${payloadPart}.${base64UrlEncode(signature)}`;
}

export async function hasValidVerification(request: Request): Promise<boolean> {
  const token = bearerToken(request);
  const secret = Deno.env.get("VERIFICATION_TOKEN_SECRET");
  if (!token || !secret || token.length > 4096) return false;
  const [payloadPart, signaturePart, extra] = token.split(".");
  if (!payloadPart || !signaturePart || extra) return false;
  try {
    const signature = base64UrlDecode(signaturePart);
    const valid = await crypto.subtle.verify("HMAC", await signingKey(secret), signature, encoder.encode(payloadPart));
    if (!valid) return false;
    const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(payloadPart)));
    const now = Math.floor(Date.now() / 1000);
    return payload?.sub === "christmas-visitor" && Number.isInteger(payload.exp) && payload.exp > now && payload.exp - now <= 30 * 60;
  } catch {
    return false;
  }
}

export async function constantTimeTextEqual(left: string, right: string): Promise<boolean> {
  const [leftDigest, rightDigest] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(left)),
    crypto.subtle.digest("SHA-256", encoder.encode(right))
  ]);
  const a = new Uint8Array(leftDigest);
  const b = new Uint8Array(rightDigest);
  let difference = left.length === right.length ? 0 : 1;
  for (let index = 0; index < a.length; index++) difference |= a[index] ^ b[index];
  return difference === 0;
}
