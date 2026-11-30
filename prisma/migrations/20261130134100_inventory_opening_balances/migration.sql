INSERT INTO "InventoryMovement" (
    "productId",
    "productName",
    "quantityChange",
    "stockAfter",
    "reason"
)
SELECT
    id,
    name,
    stock,
    stock,
    'opening_balance'::"InventoryMovementReason"
FROM "Product";
