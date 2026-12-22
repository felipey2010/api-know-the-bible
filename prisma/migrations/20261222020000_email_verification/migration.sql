BEGIN;
ALTER TABLE users
  ADD COLUMN "emailVerifiedAt" TIMESTAMP(3),
  ADD COLUMN "verificationHash" TEXT,
  ADD COLUMN "verificationExpiresAt" TIMESTAMP(3),
  ADD COLUMN "verificationSentAt" TIMESTAMP(3),
  ADD COLUMN "verificationAttempts" INTEGER NOT NULL DEFAULT 0;

-- Every existing Google identity was created from a verified Google email.
UPDATE users SET "emailVerifiedAt" = "createdAt" WHERE "googleSub" IS NOT NULL;
COMMIT;
