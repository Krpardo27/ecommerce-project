import Link from "next/link";
import { notFound } from "next/navigation";
import { orderOwner } from "@/src/features/checkout/order-owner";
import { prisma } from "@/src/lib/prisma";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import { formatOrderDate } from "@/src/features/checkout/order-status";
import OrderStatusBadge from "@/src/features/checkout/components/OrderStatusBadge";
import { FiArrowRight, FiPackage } from "react-icons/fi";

export default async function OrderPage({
  searchParams,
}: PageProps<"/mi-cuenta/pedidos">) {
  const owner = await orderOwner();
  const { before } = await searchParams;
  if (
    before !== undefined &&
    (typeof before !== "string" || !/^c[a-z0-9]{24}$/.test(before))
  )
    notFound();
  const orders = owner
    ? await prisma.order.findMany({
        where: { ...owner, ...(before ? { id: { lt: before } } : {}) },
        orderBy: { id: "desc" },
        take: 21,
        select: { id: true, total: true, status: true, createdAt: true },
      })
    : [];
  return (
    <section className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-10">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-zinc-200 pb-5">
        <div>
          <p className="mb-1 text-xs font-bold uppercase tracking-wider text-red-800">
            Historial de compras
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950">
            Mis pedidos
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Revisa el estado y consulta el comprobante de cada pedido.
          </p>
        </div>
        <Link
          href="/productos"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-red-800 hover:underline"
        >
          Explorar productos <FiArrowRight aria-hidden="true" />
        </Link>
      </header>
      {orders.length ? (
        <ul className="grid gap-3">
          {orders.slice(0, 20).map((order) => (
            <li
              key={order.id}
              className="grid min-w-0 gap-4 rounded-xl border border-zinc-200 bg-white p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-5"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-zinc-100 text-zinc-700">
                  <FiPackage aria-hidden="true" />
                </span>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-zinc-950">
                    Pedido{" "}
                    <span className="font-mono text-xs break-all">
                      #{order.id}
                    </span>
                  </p>
                  <time
                    className="block text-sm text-zinc-600"
                    dateTime={order.createdAt.toISOString()}
                  >
                    {formatOrderDate(order.createdAt)}
                  </time>
                  <OrderStatusBadge status={order.status} />
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-3 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                <span className="font-semibold tabular-nums text-zinc-950">
                  {formatPriceCLP(order.total)}
                </span>
                <Link
                  href={{
                    pathname: "/mi-cuenta/pedidos/comprobante",
                    query: { id: order.id },
                  }}
                  aria-label={`Ver comprobante del pedido ${order.id}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-200 px-3 text-sm font-semibold hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-red-800"
                >
                  Ver comprobante <FiArrowRight aria-hidden="true" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="grid justify-items-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-zinc-50 px-5 py-10 text-center">
          <FiPackage aria-hidden="true" className="size-7 text-zinc-600" />
          <h2 className="font-semibold text-zinc-950">
            {before ? "No hay más pedidos" : "No hay pedidos para mostrar"}
          </h2>
          <p className="max-w-sm text-sm text-zinc-600">
            {before
              ? "Puedes volver a la primera página del historial."
              : "Los pedidos de tu cuenta o de esta sesión de invitado aparecerán aquí."}
          </p>
        </div>
      )}
      {(before || orders.length > 20) && (
        <nav
          aria-label="Paginación de pedidos"
          className="flex flex-wrap justify-end gap-4 text-sm font-medium"
        >
          {before && (
            <Link
              className="inline-flex min-h-11 items-center underline"
              href="/mi-cuenta/pedidos"
            >
              Pedidos recientes
            </Link>
          )}
          {orders.length > 20 && (
            <Link
              className="inline-flex min-h-11 items-center underline"
              href={{
                pathname: "/mi-cuenta/pedidos",
                query: { before: orders[19].id },
              }}
            >
              Pedidos anteriores
            </Link>
          )}
        </nav>
      )}
    </section>
  );
}
