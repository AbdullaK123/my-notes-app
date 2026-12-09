import { randomBytes } from "node:crypto";

/**
 * Generates a URL-safe random token identical to Python's `secrets.token_urlsafe(nbytes)`.
 * @param nbytes Number of random bytes (defaults to 32, producing a 43-char string).
 */
export function tokenUrlSafe(nbytes: number = 32): string {
  return randomBytes(nbytes).toString("base64url");
}