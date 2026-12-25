DO $$ BEGIN
    CREATE TYPE "CbtFolderScope" AS ENUM ('PRIVATE', 'SHARED');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS "cbt_folders" (
    "id" UUID NOT NULL,
    "school_id" UUID NOT NULL,
    "parent_id" UUID,
    "name" TEXT NOT NULL,
    "scope" "CbtFolderScope" NOT NULL DEFAULT 'PRIVATE',
    "owner_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cbt_folders_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "cbt_questions" ADD COLUMN IF NOT EXISTS "folder_id" UUID;

CREATE INDEX IF NOT EXISTS "cbt_folders_school_id_scope_owner_id_idx" ON "cbt_folders"("school_id", "scope", "owner_id");
CREATE INDEX IF NOT EXISTS "cbt_folders_school_id_parent_id_idx" ON "cbt_folders"("school_id", "parent_id");
CREATE INDEX IF NOT EXISTS "cbt_questions_school_id_folder_id_idx" ON "cbt_questions"("school_id", "folder_id");

DO $$ BEGIN
    ALTER TABLE "cbt_folders" ADD CONSTRAINT "cbt_folders_school_id_fkey"
        FOREIGN KEY ("school_id") REFERENCES "schools"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE "cbt_folders" ADD CONSTRAINT "cbt_folders_parent_id_fkey"
        FOREIGN KEY ("parent_id") REFERENCES "cbt_folders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;

DO $$ BEGIN
    ALTER TABLE "cbt_questions" ADD CONSTRAINT "cbt_questions_folder_id_fkey"
        FOREIGN KEY ("folder_id") REFERENCES "cbt_folders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
EXCEPTION
    WHEN duplicate_object THEN NULL;
END $$;
