BEGIN;
CREATE INDEX "Order_userId_id_idx" ON "Order" ("userId", "id");
CREATE INDEX "Order_guestHash_id_idx" ON "Order" ("guestHash", "id");
CREATE INDEX "OrderProduct_orderId_idx" ON "OrderProduct" ("orderId");
CREATE INDEX "OrderProduct_productId_idx" ON "OrderProduct" ("productId");
COMMIT;