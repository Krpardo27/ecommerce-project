import Link from "next/link";
import { notFound } from "next/navigation";
import { orderOwner } from "@/src/features/checkout/order-owner";
import { prisma } from "@/src/lib/prisma";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import { formatOrderDate } from "@/src/features/checkout/order-status";
import OrderStatusBadge from "@/src/features/checkout/components/OrderStatusBadge";
import ProductImage from "@/src/features/products/components/ProductImage";
import { FiArrowLeft, FiFileText } from "react-icons/fi";

export default async function SuccessPage({
  searchParams,
}: PageProps<"/mi-cuenta/pedidos/comprobante">) {
  const { id } = await searchParams;
  if (typeof id !== "string" || !/^c[a-z0-9]{24}$/.test(id)) notFound();
  const owner = await orderOwner();
  if (!owner) notFound();
  const order = await prisma.order.findFirst({
    where: { id, ...owner },
    select: {
      id: true,
      status: true,
      total: true,
      createdAt: true,
      items: {
        select: {
          id: true,
          name: true,
          image: true,
          quantity: true,
          price: true,
          discountPrice: true,
        },
      },
    },
  });
  if (!order) notFound();
  return (
    <section className="mx-auto max-w-4xl space-y-5 px-4 py-8 sm:px-6 sm:py-10">
      <Link
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-zinc-700 hover:text-red-800 hover:underline"
        href="/mi-cuenta/pedidos"
      >
        <FiArrowLeft aria-hidden="true" /> Volver a mis pedidos
      </Link>
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 bg-zinc-50 p-4 sm:p-6">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-red-50 text-red-800">
              <FiFileText aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
              <h1 className="text-xl font-bold tracking-tight text-zinc-950 sm:text-2xl">
                Comprobante de pedido
              </h1>
              <p className="mt-1 font-mono text-xs break-all text-zinc-600">
                #{order.id}
              </p>
              <time
                className="mt-1 block text-sm text-zinc-600"
                dateTime={order.createdAt.toISOString()}
              >
                {formatOrderDate(order.createdAt)}
              </time>
            </div>
          </div>
          <OrderStatusBadge status={order.status} />
        </header>
        <div className="p-4 sm:p-6">
          <h2 className="text-base font-semibold text-zinc-950">
            Productos del pedido
          </h2>
          <ul className="mt-2 divide-y divide-zinc-100">
            {order.items.map((item) => {
              const unitPrice = item.discountPrice ?? item.price;
              return (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center gap-3 py-4 sm:flex-nowrap"
                >
                  <div className="relative size-12 shrink-0 rounded-lg border border-zinc-200 bg-zinc-50">
                    <ProductImage
                      src={item.image}
                      alt=""
                      sizes="48px"
                      className="p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1 basis-36">
                    <p className="text-sm font-medium wrap-anywhere text-zinc-950">
                      {item.name}
                    </p>
                    <p className="text-sm text-zinc-600">
                      {item.quantity} × {formatPriceCLP(unitPrice)}
                    </p>
                  </div>
                  <span className="ml-auto text-sm font-semibold tabular-nums text-zinc-950">
                    {formatPriceCLP(item.quantity * unitPrice)}
                  </span>
                </li>
              );
            })}
          </ul>
          <dl className="mt-3 rounded-xl bg-zinc-900 p-4 text-white sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <dt className="text-sm font-medium">Total del pedido (CLP)</dt>
              <dd className="text-xl font-bold tabular-nums">
                {formatPriceCLP(order.total)}
              </dd>
            </div>
          </dl>
          {order.status === "pending" && (
            <p className="mt-3 text-sm text-zinc-600">
              El pedido está registrado, pero el pago aún no está confirmado.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
