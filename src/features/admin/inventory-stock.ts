export const LOW_STOCK_THRESHOLD = 5;
export const MAX_INVENTORY_STOCK = 2147483647;

export const inventoryStatusValues = ["agotado", "bajo", "disponible"] as const;

export type InventoryStatus = (typeof inventoryStatusValues)[number];

export const inventoryStatusLabels: Record<InventoryStatus, string> = {
  agotado: "Agotado",
  bajo: "Bajo stock",
  disponible: "Disponible",
};

export function inventoryStatusForStock(stock: number): InventoryStatus {
  if (stock <= 0) return "agotado";
  if (stock <= LOW_STOCK_THRESHOLD) return "bajo";
  return "disponible";
}
