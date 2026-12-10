-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_hotels" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "property_type" TEXT NOT NULL DEFAULT 'Hotel',
    "group_association" TEXT,
    "category_label" TEXT,
    "location_label" TEXT,
    "location_description" TEXT,
    "tagline" TEXT,
    "short_description" TEXT,
    "description" TEXT NOT NULL,
    "important_info" TEXT,
    "reported_rating" TEXT,
    "guest_feedback" TEXT,
    "address" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "secondary_phone" TEXT,
    "internal_contacts_json" TEXT NOT NULL DEFAULT '[]',
    "email" TEXT,
    "whatsapp" TEXT,
    "website_url" TEXT,
    "instagram_url" TEXT,
    "facebook_url" TEXT,
    "maps_url" TEXT,
    "directions_url" TEXT,
    "latitude" REAL,
    "longitude" REAL,
    "main_image_url" TEXT,
    "cover_image_url" TEXT,
    "homepage_image_url" TEXT,
    "total_rooms" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_hotels" ("address", "category_label", "cover_image_url", "created_at", "description", "directions_url", "email", "facebook_url", "homepage_image_url", "id", "important_info", "instagram_url", "is_published", "latitude", "location_label", "longitude", "main_image_url", "maps_url", "name", "phone", "secondary_phone", "short_description", "slug", "tagline", "total_rooms", "updated_at", "website_url", "whatsapp") SELECT "address", "category_label", "cover_image_url", "created_at", "description", "directions_url", "email", "facebook_url", "homepage_image_url", "id", "important_info", "instagram_url", "is_published", "latitude", "location_label", "longitude", "main_image_url", "maps_url", "name", "phone", "secondary_phone", "short_description", "slug", "tagline", "total_rooms", "updated_at", "website_url", "whatsapp" FROM "hotels";
DROP TABLE "hotels";
ALTER TABLE "new_hotels" RENAME TO "hotels";
CREATE UNIQUE INDEX "hotels_slug_key" ON "hotels"("slug");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
