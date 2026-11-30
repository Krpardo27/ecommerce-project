import Link from "next/link";
import { notFound } from "next/navigation";
import { orderOwner } from "@/src/features/checkout/order-owner";
import { prisma } from "@/src/lib/prisma";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import { orderStatus } from "@/src/features/checkout/order-status";

export default async function OrderPage({searchParams}: PageProps<"/mi-cuenta/pedidos">) {
  const owner = await orderOwner();
  const { before } = await searchParams;
  if (before !== undefined && (typeof before !== "string" || !/^c[a-z0-9]{24}$/.test(before))) notFound();
  const orders = owner ? await prisma.order.findMany({
    where: { ...owner, ...(before ? { id: { lt: before } } : {}) },
    orderBy: { id: "desc" }, take: 21,
    select: { id: true, total: true, status: true, createdAt: true },
  }) : [];
  return (
    <section className="max-w-3xl mx-auto py-10 px-4 space-y-4">
      <h1 className="text-2xl font-semibold">Mis pedidos</h1>
      {!orders.length && <p>No hay pedidos para mostrar.</p>}
      <ul className="divide-y">{orders.slice(0, 20).map(order => <li key={order.id} className="py-3">
        <Link className="underline" href={`/mi-cuenta/pedidos/comprobante?id=${order.id}`}>Pedido {order.id}</Link>
        <p>{order.createdAt.toLocaleDateString("es-CL")} · {orderStatus(order.status)} · {formatPriceCLP(order.total)}</p>
      </li>)}</ul>
      {orders.length > 20 && <Link href={`/mi-cuenta/pedidos?before=${orders[19].id}`}>Pedidos anteriores</Link>}
      <p><Link href="/productos">Volver a productos</Link></p>
    </section>
  );
}