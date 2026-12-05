-- Require a fresh password sign-in after switching from the enrollment flow.
ALTER TABLE "Session" ADD COLUMN "passwordVerified" BOOLEAN NOT NULL DEFAULT false;
