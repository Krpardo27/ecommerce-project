import { orderStatus } from "../order-status";

export default function OrderStatusBadge({ status }: { status: string }) {
  const color =
    status === "paid"
      ? "bg-emerald-50 text-emerald-800"
      : status === "pending"
        ? "bg-amber-50 text-amber-900"
        : status === "cancelled"
          ? "bg-red-50 text-red-800"
          : "bg-zinc-100 text-zinc-700";

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${color}`}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {orderStatus(status)}
    </span>
  );
}
