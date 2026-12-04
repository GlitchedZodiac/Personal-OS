-- Multi-user phase 2, step 1 (2026-12). ADDITIVE ONLY: a users table and an
-- empty, nullable userId on device_sessions and ai_usage_events. The running
-- app ignores both columns, so deploying this changes no behaviour. Existing
-- rows are stamped with the owner by scripts/multi-user/stamp-owner.mjs.

-- AlterTable
ALTER TABLE "ai_usage_events" ADD COLUMN     "userId" TEXT;

-- AlterTable
ALTER TABLE "device_sessions" ADD COLUMN     "userId" TEXT;

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "displayName" TEXT NOT NULL DEFAULT '',
    "role" TEXT NOT NULL DEFAULT 'member',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastLoginAt" TIMESTAMP(3),
    "disabledAt" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "ai_usage_events_userId_createdAt_idx" ON "ai_usage_events"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "device_sessions_userId_idx" ON "device_sessions"("userId");

-- AddForeignKey
ALTER TABLE "device_sessions" ADD CONSTRAINT "device_sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- At most one owner. A second concurrent ensureOwnerUser() hits this and
-- re-reads the first one instead of creating a twin.
CREATE UNIQUE INDEX "users_single_owner" ON "users"("role") WHERE "role" = 'owner';
