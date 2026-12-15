ALTER TABLE "Order" ADD COLUMN "shippingAddress" JSONB;

CREATE TABLE "ShippingAddress" (
    "id" UUID NOT NULL,
    "userId" TEXT NOT NULL,
    "alias" TEXT NOT NULL,
    "receiverName" TEXT NOT NULL,
    "receiverLastName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "street" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "apartment" TEXT,
    "region" TEXT NOT NULL,
    "commune" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'CL',
    "postalCode" TEXT,
    "references" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ShippingAddress_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "ShippingAddress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX "ShippingAddress_userId_createdAt_idx" ON "ShippingAddress"("userId", "createdAt");
CREATE UNIQUE INDEX "ShippingAddress_one_default_per_user" ON "ShippingAddress"("userId") WHERE "isDefault";
