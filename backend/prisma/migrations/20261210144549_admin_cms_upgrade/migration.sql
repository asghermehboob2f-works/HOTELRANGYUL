-- AlterTable
ALTER TABLE "hotels" ADD COLUMN "category_label" TEXT;
ALTER TABLE "hotels" ADD COLUMN "directions_url" TEXT;
ALTER TABLE "hotels" ADD COLUMN "facebook_url" TEXT;
ALTER TABLE "hotels" ADD COLUMN "homepage_image_url" TEXT;
ALTER TABLE "hotels" ADD COLUMN "important_info" TEXT;
ALTER TABLE "hotels" ADD COLUMN "instagram_url" TEXT;
ALTER TABLE "hotels" ADD COLUMN "location_label" TEXT;
ALTER TABLE "hotels" ADD COLUMN "main_image_url" TEXT;
ALTER TABLE "hotels" ADD COLUMN "maps_url" TEXT;
ALTER TABLE "hotels" ADD COLUMN "secondary_phone" TEXT;
ALTER TABLE "hotels" ADD COLUMN "short_description" TEXT;
ALTER TABLE "hotels" ADD COLUMN "website_url" TEXT;

-- CreateTable
CREATE TABLE "contact_submissions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reference_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "guests" TEXT,
    "subject" TEXT NOT NULL,
    "property_slug" TEXT,
    "message" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'new',
    "admin_notes" TEXT,
    "ip_address" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "content_revisions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entity_type" TEXT NOT NULL,
    "entity_id" TEXT NOT NULL,
    "summary" TEXT,
    "previous_json" TEXT NOT NULL,
    "new_json" TEXT NOT NULL,
    "admin_id" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_content_sections" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "page_id" TEXT NOT NULL,
    "section_key" TEXT NOT NULL,
    "section_type" TEXT NOT NULL DEFAULT 'standard',
    "heading" TEXT,
    "subheading" TEXT,
    "body" TEXT,
    "image_url" TEXT,
    "cta_label" TEXT,
    "cta_url" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "content_sections_page_id_fkey" FOREIGN KEY ("page_id") REFERENCES "pages" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_content_sections" ("body", "created_at", "cta_label", "cta_url", "heading", "id", "is_published", "page_id", "section_key", "sort_order", "subheading", "updated_at") SELECT "body", "created_at", "cta_label", "cta_url", "heading", "id", "is_published", "page_id", "section_key", "sort_order", "subheading", "updated_at" FROM "content_sections";
DROP TABLE "content_sections";
ALTER TABLE "new_content_sections" RENAME TO "content_sections";
CREATE INDEX "content_sections_page_id_sort_order_idx" ON "content_sections"("page_id", "sort_order");
CREATE UNIQUE INDEX "content_sections_page_id_section_key_key" ON "content_sections"("page_id", "section_key");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "contact_submissions_reference_id_key" ON "contact_submissions"("reference_id");

-- CreateIndex
CREATE INDEX "contact_submissions_status_created_at_idx" ON "contact_submissions"("status", "created_at");

-- CreateIndex
CREATE INDEX "contact_submissions_email_idx" ON "contact_submissions"("email");

-- CreateIndex
CREATE INDEX "content_revisions_entity_type_entity_id_created_at_idx" ON "content_revisions"("entity_type", "entity_id", "created_at");
