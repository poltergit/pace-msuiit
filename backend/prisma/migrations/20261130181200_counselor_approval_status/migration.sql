ALTER TABLE "counselor_profiles"
    ADD COLUMN "approval_status" TEXT NOT NULL DEFAULT 'approved';

ALTER TABLE "counselor_profiles"
    ALTER COLUMN "approval_status" SET DEFAULT 'pending';

CREATE INDEX "counselor_profiles_approval_status_idx"
    ON "counselor_profiles"("approval_status");