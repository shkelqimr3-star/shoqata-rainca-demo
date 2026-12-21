import { createHash, randomBytes } from "node:crypto";

// These are generated 256-bit bearer credentials, never human-chosen passwords.
export const PORTAL_TOKEN_PATTERN = /^[A-Za-z0-9_-]{43}$/;
export function newPortalToken() { return randomBytes(32).toString("base64url"); }
export function tokenDigest(value: string) { return createHash("sha256").update(value).digest("hex"); }
export function memberBinding(member: { sourceIndex: number; firstName: string; lastName: string }) {
  // A reused source number or a corrected identity must never silently expose another person's account.
  return tokenDigest(JSON.stringify([member.sourceIndex, member.firstName.trim().normalize("NFC"), member.lastName.trim().normalize("NFC")]));
}
export function normalizePortalToken(value: string) {
  const clean = value.trim();
  return PORTAL_TOKEN_PATTERN.test(clean) ? clean : null;
}
