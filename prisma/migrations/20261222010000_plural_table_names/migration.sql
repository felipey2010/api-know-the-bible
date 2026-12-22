BEGIN;

ALTER TABLE "User" RENAME TO users;
ALTER TABLE "Session" RENAME TO sessions;

ALTER TABLE users RENAME CONSTRAINT "User_pkey" TO users_pkey;
ALTER TABLE sessions RENAME CONSTRAINT "Session_pkey" TO sessions_pkey;
ALTER TABLE sessions RENAME CONSTRAINT "Session_userId_fkey" TO "sessions_userId_fkey";
ALTER INDEX "User_email_key" RENAME TO users_email_key;
ALTER INDEX "User_googleSub_key" RENAME TO "users_googleSub_key";
ALTER INDEX "Session_accessHash_key" RENAME TO "sessions_accessHash_key";
ALTER INDEX "Session_refreshHash_key" RENAME TO "sessions_refreshHash_key";
ALTER INDEX "Session_userId_idx" RENAME TO "sessions_userId_idx";
ALTER INDEX "Session_expiresAt_idx" RENAME TO "sessions_expiresAt_idx";

COMMIT;
