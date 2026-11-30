export const FAVORITES_BATCH_SIZE = 50;
const MAX_PRODUCT_ID = 2_147_483_647;

export function isProductId(id: unknown): id is number {
  return (
    typeof id === "number" &&
    Number.isInteger(id) &&
    id > 0 &&
    id <= MAX_PRODUCT_ID
  );
}

export function parseProductIds(raw: string | null): number[] | null {
  if (!raw || raw.length > FAVORITES_BATCH_SIZE * 11 - 1) return null;
  const parts = raw.split(",");
  if (
    parts.length > FAVORITES_BATCH_SIZE ||
    !parts.every((part) => /^[1-9]\d{0,9}$/.test(part))
  )
    return null;
  const ids = parts.map(Number);
  return ids.every(isProductId) ? [...new Set(ids)] : null;
}
