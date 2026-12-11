-- CreateTable
CREATE TABLE "destinations" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'attraction',
    "summary" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "how_to_reach" TEXT,
    "distance_from_kargil" TEXT,
    "travel_time" TEXT,
    "time_required" TEXT,
    "best_time_to_visit" TEXT,
    "altitude" TEXT,
    "tips" TEXT,
    "hero_image_url" TEXT,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "destination_images" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "destination_id" TEXT NOT NULL,
    "media_asset_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "caption" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "destination_images_destination_id_fkey" FOREIGN KEY ("destination_id") REFERENCES "destinations" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "destination_images_media_asset_id_fkey" FOREIGN KEY ("media_asset_id") REFERENCES "media_assets" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "blog_categories" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0
);

-- CreateTable
CREATE TABLE "blog_posts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "category_id" TEXT,
    "title" TEXT NOT NULL,
    "excerpt" TEXT,
    "body" TEXT NOT NULL,
    "cover_asset_id" TEXT,
    "hero_image_url" TEXT,
    "meta_title" TEXT,
    "meta_description" TEXT,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "published_at" DATETIME,
    "read_minutes" INTEGER NOT NULL DEFAULT 5,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "blog_posts_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "blog_categories" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "blog_posts_cover_asset_id_fkey" FOREIGN KEY ("cover_asset_id") REFERENCES "media_assets" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "taxi_vehicles" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT 'sedan',
    "capacity" TEXT NOT NULL,
    "description" TEXT,
    "luggage_note" TEXT,
    "example_model" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "taxi_packages" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "vehicle_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "route_name" TEXT NOT NULL,
    "routeType" TEXT NOT NULL DEFAULT 'sightseeing',
    "distance_label" TEXT,
    "duration_label" TEXT,
    "price_label" TEXT NOT NULL,
    "description" TEXT,
    "highlights_json" TEXT NOT NULL DEFAULT '[]',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_published" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "taxi_packages_vehicle_id_fkey" FOREIGN KEY ("vehicle_id") REFERENCES "taxi_vehicles" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "b2b_enquiries" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "reference_id" TEXT NOT NULL,
    "company_name" TEXT NOT NULL,
    "contact_name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "businessType" TEXT NOT NULL DEFAULT 'travel-agency',
    "city" TEXT,
    "message" TEXT NOT NULL,
    "requirements" TEXT,
    "status" TEXT NOT NULL DEFAULT 'new',
    "admin_notes" TEXT,
    "ip_address" TEXT,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "promo_popups" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "badge_text" TEXT,
    "description" TEXT NOT NULL,
    "image_url" TEXT,
    "cta_label" TEXT,
    "cta_url" TEXT,
    "frequency_hours" INTEGER NOT NULL DEFAULT 24,
    "starts_at" DATETIME,
    "ends_at" DATETIME,
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "destinations_slug_key" ON "destinations"("slug");

-- CreateIndex
CREATE INDEX "destinations_is_published_sort_order_idx" ON "destinations"("is_published", "sort_order");

-- CreateIndex
CREATE INDEX "destination_images_destination_id_sort_order_idx" ON "destination_images"("destination_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "blog_categories_slug_key" ON "blog_categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "blog_posts_slug_key" ON "blog_posts"("slug");

-- CreateIndex
CREATE INDEX "blog_posts_is_published_published_at_idx" ON "blog_posts"("is_published", "published_at");

-- CreateIndex
CREATE INDEX "blog_posts_category_id_idx" ON "blog_posts"("category_id");

-- CreateIndex
CREATE INDEX "taxi_vehicles_is_published_sort_order_idx" ON "taxi_vehicles"("is_published", "sort_order");

-- CreateIndex
CREATE INDEX "taxi_packages_vehicle_id_sort_order_idx" ON "taxi_packages"("vehicle_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "b2b_enquiries_reference_id_key" ON "b2b_enquiries"("reference_id");

-- CreateIndex
CREATE INDEX "b2b_enquiries_status_created_at_idx" ON "b2b_enquiries"("status", "created_at");
