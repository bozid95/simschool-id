-- Additive, idempotent scale performance indexes (B-Tree, Partial, GIN, & pg_trgm)
-- for multi-school & 3,000-10,000+ students. 100% safe for `simschool update`.

-- 1. CBT proctoring, auto-finalize, & portal exam listing
CREATE INDEX IF NOT EXISTS "idx_cbt_attempts_open_deadline"
  ON "cbt_attempts" ("exam_id", "deadline_at")
  WHERE "submitted_at" IS NULL;

CREATE INDEX IF NOT EXISTS "idx_cbt_attempts_exam_submitted"
  ON "cbt_attempts" ("exam_id", "submitted_at");

CREATE INDEX IF NOT EXISTS "idx_cbt_exams_classroom_ids_gin"
  ON "cbt_exams" USING GIN ("classroom_ids");

-- 2. Enrollments, Students, & Attendance counting/dashboards
CREATE INDEX IF NOT EXISTS "idx_enrollments_school_student_status_start"
  ON "enrollments" ("school_id", "student_id", "status", "start_date" DESC);

CREATE INDEX IF NOT EXISTS "idx_students_school_created"
  ON "students" ("school_id", "created_at" DESC);

CREATE INDEX IF NOT EXISTS "idx_attendance_records_day_status"
  ON "attendance_records" ("attendance_day_id", "status");

-- 3. Finance invoices, items, & payments reports/counting (including partial indexes for dashboards)
CREATE INDEX IF NOT EXISTS "idx_invoice_items_school_period"
  ON "invoice_items" ("school_id", "period");

CREATE INDEX IF NOT EXISTS "idx_invoices_school_status_due"
  ON "invoices" ("school_id", "status", "due_date");

CREATE INDEX IF NOT EXISTS "idx_invoices_school_unpaid_due"
  ON "invoices" ("school_id", "due_date")
  WHERE "status" IN ('UNPAID', 'PARTIAL');

CREATE INDEX IF NOT EXISTS "idx_invoices_school_issue_date"
  ON "invoices" ("school_id", "issue_date")
  WHERE "status" <> 'VOID';

CREATE INDEX IF NOT EXISTS "idx_payments_school_paid_at"
  ON "payments" ("school_id", "paid_at" DESC);

CREATE INDEX IF NOT EXISTS "idx_payments_school_valid_paid_at"
  ON "payments" ("school_id", "paid_at" DESC)
  WHERE "status" = 'VALID';

-- 4. Audit logs pagination, counting, & activity insights
CREATE INDEX IF NOT EXISTS "idx_audit_logs_school_created_desc"
  ON "audit_logs" ("school_id", "created_at" DESC);

CREATE INDEX IF NOT EXISTS "idx_audit_logs_school_entity"
  ON "audit_logs" ("school_id", "entity");

-- 5. pg_trgm GIN trigram indexes for fast ILIKE '%search%' across thousands of rows
-- Wrapped safely so restricted managed Postgres instances never fail migration.
DO $$
BEGIN
  CREATE EXTENSION IF NOT EXISTS pg_trgm;
  CREATE INDEX IF NOT EXISTS "idx_students_name_trgm" ON "students" USING GIN ("name" gin_trgm_ops);
  CREATE INDEX IF NOT EXISTS "idx_students_nis_trgm" ON "students" USING GIN ("nis" gin_trgm_ops);
  CREATE INDEX IF NOT EXISTS "idx_students_nisn_trgm" ON "students" USING GIN ("nisn" gin_trgm_ops);
  CREATE INDEX IF NOT EXISTS "idx_teachers_name_trgm" ON "teachers" USING GIN ("name" gin_trgm_ops);
  CREATE INDEX IF NOT EXISTS "idx_invoices_number_trgm" ON "invoices" USING GIN ("number" gin_trgm_ops);
EXCEPTION
  WHEN insufficient_privilege OR undefined_file OR feature_not_supported THEN
    NULL;
END
$$;
