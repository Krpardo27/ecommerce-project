import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";
import { orderStatus } from "@/src/features/checkout/order-status";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import Section from "@/src/shared/components/ui/PanelSection";
import CancelOrderForm from "@/src/features/admin/orders/CancelOrderForm";

export default async function OrderDetail({
  params,
}: PageProps<"/admin/dashboard/orders/[id]">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^c[a-z0-9]{24}$/.test(id)) notFound();
  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      status: true,
      total: true,
      items: {
        select: {
          id: true,
          name: true,
          quantity: true,
          price: true,
          discountPrice: true,
        },
      },
    },
  });
  if (!order) notFound();
  return (
    <Section
      title={`Pedido #${id}`}
      description={`Estado: ${orderStatus(order.status)}`}
    >
      <ul className="divide-y divide-zinc-200">
        {order.items.map((i) => (
          <li key={i.id} className="flex flex-wrap justify-between gap-2 py-3">
            <span>{i.name}</span>
            <span>
              {i.quantity} × {formatPriceCLP(i.discountPrice ?? i.price)}
            </span>
          </li>
        ))}
      </ul>
      <p className="font-bold">
        Total solicitado: {formatPriceCLP(order.total)}
      </p>
      {order.status === "pending" && <CancelOrderForm orderId={id} />}
      <Link href="/admin/dashboard/orders" className="underline">
        Volver a pedidos
      </Link>
    </Section>
  );
}
