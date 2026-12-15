import "server-only";
import { createHash, randomBytes } from "node:crypto";

/** Agent keys look like bic_<43 random chars>. Only a SHA-256 hash is stored. */
export const KEY_PREFIX = "bic_";

export function generateAgentKey() {
  const key = KEY_PREFIX + randomBytes(32).toString("base64url");
  return { key, hash: hashAgentKey(key), prefix: key.slice(0, 10) };
}

export function hashAgentKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

/** Reads "Authorization: Bearer bic_..." and returns the key hash, or null. */
export function keyHashFromRequest(request: Request): string | null {
  const header = request.headers.get("authorization") ?? "";
  const match = header.match(/^Bearer\s+(bic_[A-Za-z0-9_-]{20,100})$/);
  return match ? hashAgentKey(match[1]) : null;
}
