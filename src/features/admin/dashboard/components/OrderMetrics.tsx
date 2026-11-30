import Link from "next/link";
import {
  FiClock,
  FiDollarSign,
  FiPackage,
  FiShoppingBag,
} from "react-icons/fi";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import type { Period } from "../period";

export default function OrderMetrics({
  totals: { count, pending, amount },
  days,
}: {
  totals: { count: number; pending: number; amount: number };
  days: Period;
}) {
  const cards = [
    {
      title: "Pedidos",
      value: count.toLocaleString("es-CL"),
      icon: FiShoppingBag,
    },
    {
      title: "Pedidos pendientes",
      value: pending.toLocaleString("es-CL"),
      icon: FiClock,
      href: `/admin/dashboard/orders?estado=pending&dias=${days}`,
    },
    {
      title: "Importe solicitado",
      value: formatPriceCLP(amount),
      icon: FiDollarSign,
    },
    {
      title: "Ticket promedio",
      value: count ? formatPriceCLP(amount / count) : "—",
      icon: FiPackage,
    },
  ];
  return (
    <section
      aria-label="Indicadores del período"
      className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map(({ title, value, icon: Icon, href }) => {
        const content = (
          <>
            <div className="flex items-center justify-between gap-2 text-sm text-zinc-600">
              {title}
              <Icon aria-hidden="true" />
            </div>
            <p className="mt-3 text-2xl font-bold tabular-nums">{value}</p>
          </>
        );
        const style = "min-w-0 rounded-xl border border-zinc-200 bg-white p-5";
        return href ? (
          <Link
            key={title}
            href={href}
            className={`${style} hover:border-red-600 hover:text-red-800`}
          >
            {content}
          </Link>
        ) : (
          <div key={title} className={style}>
            {content}
          </div>
        );
      })}
    </section>
  );
}
