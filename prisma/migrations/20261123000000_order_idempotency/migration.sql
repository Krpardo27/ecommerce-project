-- Existing orders keep NULLs; no backfill or ownership inference from email.
BEGIN;
ALTER TABLE "Order" ADD COLUMN "requestKey" UUID,
                    ADD COLUMN "requestHash" TEXT,
                    ADD COLUMN "guestHash" TEXT;
CREATE UNIQUE INDEX "Order_requestKey_key" ON "Order"("requestKey");
COMMIT;