-- Step 1: add the new template values. Kept in its own migration because
-- PostgreSQL cannot use a freshly added enum value inside the same transaction.
ALTER TYPE "InvitationTemplate" ADD VALUE IF NOT EXISTS 'BOTANICAL';
ALTER TYPE "InvitationTemplate" ADD VALUE IF NOT EXISTS 'NOIR';
