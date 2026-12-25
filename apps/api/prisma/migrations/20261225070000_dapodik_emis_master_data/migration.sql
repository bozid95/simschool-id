-- Additive optional Dapodik & EMIS fields across core master data tables
-- 100% backward-compatible for existing self-hosted deployments

ALTER TABLE "schools"
  ADD COLUMN IF NOT EXISTS "nsm" TEXT,
  ADD COLUMN IF NOT EXISTS "ownership_status" TEXT;

ALTER TABLE "terms"
  ADD COLUMN IF NOT EXISTS "is_active" BOOLEAN NOT NULL DEFAULT false;

ALTER TABLE "grade_levels"
  ADD COLUMN IF NOT EXISTS "phase" TEXT;

ALTER TABLE "classrooms"
  ADD COLUMN IF NOT EXISTS "curriculum" TEXT;

ALTER TABLE "teachers"
  ADD COLUMN IF NOT EXISTS "nik" TEXT,
  ADD COLUMN IF NOT EXISTS "peg_id" TEXT,
  ADD COLUMN IF NOT EXISTS "ptk_type" TEXT;

ALTER TABLE "students"
  ADD COLUMN IF NOT EXISTS "photo_url" TEXT;

ALTER TABLE "student_profiles"
  ADD COLUMN IF NOT EXISTS "nationality" TEXT,
  ADD COLUMN IF NOT EXISTS "pkh_number" TEXT,
  ADD COLUMN IF NOT EXISTS "kks_number" TEXT,
  ADD COLUMN IF NOT EXISTS "father_birth_year" INTEGER,
  ADD COLUMN IF NOT EXISTS "father_phone" TEXT,
  ADD COLUMN IF NOT EXISTS "mother_birth_year" INTEGER,
  ADD COLUMN IF NOT EXISTS "mother_phone" TEXT;

ALTER TABLE "guardians"
  ADD COLUMN IF NOT EXISTS "nik" TEXT,
  ADD COLUMN IF NOT EXISTS "birth_year" INTEGER,
  ADD COLUMN IF NOT EXISTS "education" TEXT,
  ADD COLUMN IF NOT EXISTS "occupation" TEXT,
  ADD COLUMN IF NOT EXISTS "income" TEXT;

