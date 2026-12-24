-- Additive change for the existing database managed with Prisma db push and
-- the v2 bootstrap functions. Run as one transaction before the application rollout.
BEGIN;

CREATE TABLE IF NOT EXISTS "V2MemberSnapshot" (
  "sourceIndex" bigint PRIMARY KEY,
  "sourceNo" integer NOT NULL UNIQUE,
  "firstName" text NOT NULL,
  "lastName" text NOT NULL,
  "payments" jsonb NOT NULL,
  "isPublic" boolean NOT NULL DEFAULT false
);

ALTER TABLE "MembershipApplication" ADD COLUMN IF NOT EXISTS "memberSourceIndex" text;
CREATE INDEX IF NOT EXISTS "MembershipApplication_review_idx"
  ON "MembershipApplication" ("status", "createdAt" DESC, "id" DESC);
CREATE INDEX IF NOT EXISTS "MembershipApplication_normalized_email_idx"
  ON "MembershipApplication" (lower(btrim("email")));
CREATE INDEX IF NOT EXISTS "Member_v2_notes_idx" ON "Member" ("notes" text_pattern_ops);

CREATE TABLE IF NOT EXISTS "AdminSession" (
  "tokenHash" text PRIMARY KEY,
  "panel" text NOT NULL,
  "passwordTag" text NOT NULL,
  "expiresAt" timestamp(3) NOT NULL
);
CREATE INDEX IF NOT EXISTS "AdminSession_expiresAt_idx" ON "AdminSession" ("expiresAt");

CREATE TABLE IF NOT EXISTS "RequestLimit" (
  "key" text PRIMARY KEY,
  "hits" integer NOT NULL,
  "expiresAt" timestamp(3) NOT NULL
);
CREATE INDEX IF NOT EXISTS "RequestLimit_expiresAt_idx" ON "RequestLimit" ("expiresAt");

COMMIT;
