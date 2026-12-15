ALTER TABLE "Product" ADD COLUMN "gallery" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
ALTER TABLE "Product" ADD CONSTRAINT "Product_gallery_max_four" CHECK (cardinality("gallery") <= 4);
