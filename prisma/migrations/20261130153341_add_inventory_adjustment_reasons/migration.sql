-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "InventoryMovementReason" ADD VALUE 'correction';
ALTER TYPE "InventoryMovementReason" ADD VALUE 'count';
ALTER TYPE "InventoryMovementReason" ADD VALUE 'damaged';
ALTER TYPE "InventoryMovementReason" ADD VALUE 'promotion_donation';
ALTER TYPE "InventoryMovementReason" ADD VALUE 'received';
ALTER TYPE "InventoryMovementReason" ADD VALUE 'return_restock';
ALTER TYPE "InventoryMovementReason" ADD VALUE 'theft_or_loss';
