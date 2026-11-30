import type { InventoryMovementReason } from "@/src/generated/prisma/client";
import Link from "next/link";
import { inventoryAdjustmentReasonLabels } from "../schemas/inventory-adjustment.schema";

const reasonLabels: Record<InventoryMovementReason, string> = {
  ...inventoryAdjustmentReasonLabels,
  opening_balance: "Saldo inicial",
  adjustment: "Ajuste administrativo",
  order: "Pedido registrado",
  cancellation: "Pedido cancelado",
};

const date = new Intl.DateTimeFormat("es-CL", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

type Movement = {
  id: number;
  productName: string;
  quantityChange: number;
  stockAfter: number | null;
  reason: InventoryMovementReason;
  note: string | null;
  orderId: string | null;
  actorEmail: string | null;
  createdAt: Date;
};

export default function InventoryMovementHistory({
  movements,
}: {
  movements: Movement[];
}) {
  return (
    <section
      aria-labelledby="inventory-history-heading"
      className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <header className="mb-4">
        <h2
          id="inventory-history-heading"
          className="text-lg font-semibold text-zinc-950"
        >
          Historial de inventario
        </h2>
        <p className="mt-1 text-sm text-zinc-600">
          Últimos movimientos registrados para este producto.
        </p>
      </header>
      {movements.length === 0 ? (
        <p className="text-sm text-zinc-600">Aún no hay movimientos.</p>
      ) : (
        <ol className="divide-y divide-zinc-200">
          {movements.map((movement) => (
            <li
              key={movement.id}
              className="flex flex-wrap items-start justify-between gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="min-w-0">
                <p className="font-medium text-zinc-950">
                  {reasonLabels[movement.reason]}
                </p>
                <p className="text-sm text-zinc-600">
                  {date.format(movement.createdAt)} ·{" "}
                  {movement.actorEmail ?? "Sistema"}
                </p>
                {movement.orderId && (
                  <Link
                    href={`/admin/dashboard/orders/${movement.orderId}`}
                    className="text-sm underline underline-offset-2"
                  >
                    Pedido #{movement.orderId.slice(-8)}
                  </Link>
                )}
                <p className="text-xs text-zinc-500">
                  Nombre registrado: {movement.productName}
                </p>
                {movement.note && (
                  <p className="mt-1 text-sm text-zinc-700">
                    Detalle: {movement.note}
                  </p>
                )}
              </div>
              <div className="text-right tabular-nums">
                <p
                  className={`font-semibold ${movement.quantityChange > 0 ? "text-emerald-800" : movement.quantityChange < 0 ? "text-red-800" : "text-zinc-700"}`}
                >
                  {movement.quantityChange > 0 ? "+" : ""}
                  {movement.quantityChange.toLocaleString("es-CL")} unidades
                </p>
                <p className="text-xs text-zinc-600">
                  Saldo: {movement.stockAfter?.toLocaleString("es-CL") ?? "—"}
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
