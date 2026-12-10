-- AlterTable
ALTER TABLE "hotels" ADD COLUMN "cover_image_url" TEXT;

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_media_assets" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "hotel_id" TEXT,
    "role" TEXT NOT NULL DEFAULT 'general',
    "filename" TEXT NOT NULL,
    "original_name" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "storage_path" TEXT NOT NULL,
    "public_url" TEXT NOT NULL,
    "alt_text" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "media_assets_hotel_id_fkey" FOREIGN KEY ("hotel_id") REFERENCES "hotels" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_media_assets" ("alt_text", "created_at", "filename", "height", "id", "mime_type", "original_name", "public_url", "size_bytes", "storage_path", "updated_at", "width") SELECT "alt_text", "created_at", "filename", "height", "id", "mime_type", "original_name", "public_url", "size_bytes", "storage_path", "updated_at", "width" FROM "media_assets";
DROP TABLE "media_assets";
ALTER TABLE "new_media_assets" RENAME TO "media_assets";
CREATE UNIQUE INDEX "media_assets_filename_key" ON "media_assets"("filename");
CREATE INDEX "media_assets_hotel_id_role_idx" ON "media_assets"("hotel_id", "role");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
