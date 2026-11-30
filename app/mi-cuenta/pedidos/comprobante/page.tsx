
import Link from "next/link";
import { notFound } from "next/navigation";
import { orderOwner } from "@/src/features/checkout/order-owner";
import { prisma } from "@/src/lib/prisma";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import { orderStatus } from "@/src/features/checkout/order-status";

export default async function SuccessPage({searchParams}: PageProps<"/mi-cuenta/pedidos/comprobante">) {
  const {id} = await searchParams;
  if (typeof id !== "string" || !/^c[a-z0-9]{24}$/.test(id)) notFound();
  const owner = await orderOwner();
  if (!owner) notFound();
  const order = await prisma.order.findFirst({ where: {id, ...owner}, select: {
    id: true, status: true, total: true,
    items: { select: {id: true, name: true, quantity: true, price: true, discountPrice: true} },
  } });
  if (!order) notFound();
  return (
    <section className="max-w-2xl mx-auto py-10 px-4 space-y-4">
      <h1 className="text-2xl font-semibold">Comprobante de pedido</h1>
      <p>Pedido {order.id} · {orderStatus(order.status)}</p>
      <ul className="divide-y">{order.items.map(i => <li key={i.id} className="py-2">
        {i.name} · {i.quantity} × {formatPriceCLP(i.discountPrice ?? i.price)}
      </li>)}</ul>
      <p><strong>Total: {formatPriceCLP(order.total)}</strong></p>
      <Link className="underline" href="/mi-cuenta/pedidos">Ver mis pedidos</Link>
    </section>
  );
}
