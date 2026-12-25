CREATE UNIQUE INDEX IF NOT EXISTS "terms_one_active_per_school" ON "terms"("school_id") WHERE "is_active";
