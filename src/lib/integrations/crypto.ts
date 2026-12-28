import crypto from "crypto";

/**
 * Server-only cryptography for OAuth token encryption at rest (AES-256-GCM)
 * and constant-time HMAC-SHA256 webhook signature verification.
 */

function deriveKey(secret: string): Buffer {
  return crypto.createHash("sha256").update(secret, "utf8").digest();
}

export function encryptToken(plaintext: string): string {
  const secret = process.env.INTEGRATION_ENCRYPTION_KEY || process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error("INTEGRATION_ENCRYPTION_KEY is not configured.");
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", deriveKey(secret), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("base64url")}.${tag.toString("base64url")}.${encrypted.toString("base64url")}`;
}

export function decryptToken(ciphertext: string): string {
  const secret = process.env.INTEGRATION_ENCRYPTION_KEY || process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error("INTEGRATION_ENCRYPTION_KEY is not configured.");
  }
  const [ivB64, tagB64, dataB64] = ciphertext.split(".");
  if (!ivB64 || !tagB64 || !dataB64) {
    throw new Error("Invalid encrypted token format.");
  }
  const decipher = crypto.createDecipheriv("aes-256-gcm", deriveKey(secret), Buffer.from(ivB64, "base64url"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64url"));
  const decrypted = Buffer.concat([decipher.update(Buffer.from(dataB64, "base64url")), decipher.final()]);
  return decrypted.toString("utf8");
}

function timingSafeHexEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/** Verifies Meta/Instagram/WhatsApp `X-Hub-Signature-256: sha256=<hex>` header. */
export function verifyMetaSignature(rawBody: string, headerValue: string | null, appSecret: string): boolean {
  if (!headerValue || !headerValue.startsWith("sha256=")) return false;
  const provided = headerValue.slice("sha256=".length).toLowerCase();
  const expected = crypto.createHmac("sha256", appSecret).update(rawBody, "utf8").digest("hex").toLowerCase();
  return timingSafeHexEqual(provided, expected);
}

/** Verifies generic HMAC-SHA256 webhook signatures (`sha256=<hex>` or raw hex). */
export function verifyHmacSignature(rawBody: string, headerValue: string | null, secret: string): boolean {
  if (!headerValue) return false;
  const provided = (headerValue.startsWith("sha256=") ? headerValue.slice(7) : headerValue).toLowerCase();
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex").toLowerCase();
  return timingSafeHexEqual(provided, expected);
}
