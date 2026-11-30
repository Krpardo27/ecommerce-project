ALTER TABLE "Product"
ADD COLUMN "stock" INTEGER NOT NULL DEFAULT 0,
ADD CONSTRAINT "Product_stock_nonnegative" CHECK ("stock" >= 0);
