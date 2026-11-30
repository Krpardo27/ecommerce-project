import Link from "next/link";
import { requireAdmin } from "@/src/lib/auth-server";
import { dashboardData } from "@/src/features/admin/dashboard/data";
import { readPeriod } from "@/src/features/admin/dashboard/period";
import DashboardHeader from "@/src/features/admin/dashboard/components/DashboardHeader";
import OrderMetrics from "@/src/features/admin/dashboard/components/OrderMetrics";
import OrderTrend from "@/src/features/admin/dashboard/components/OrderTrend";
import OrdersTable from "@/src/features/admin/dashboard/components/OrdersTable";
import TopProducts from "@/src/features/admin/dashboard/components/TopProducts";

export default async function DashboardPage({
  searchParams,
}: PageProps<"/admin/dashboard">) {
  const { user } = await requireAdmin();
  const days = readPeriod((await searchParams).dias);
  const { totals, products, recent, series } = await dashboardData(days);
  return (
    <div className="space-y-5">
      <DashboardHeader name={user.name} days={days} />
      <section
        id="analitica"
        aria-labelledby="analytics-heading"
        className="scroll-mt-6 space-y-3"
      >
        <h2 id="analytics-heading" className="text-lg font-semibold">
          Analítica de pedidos
        </h2>
        <OrderMetrics totals={totals} days={days} />
        <p className="text-xs text-zinc-600">
          Importes en CLP de pedidos de todos los estados. No representan dinero
          cobrado.
        </p>
      </section>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(15rem,2fr)]">
        <section className="min-w-0 rounded-xl border border-zinc-200 bg-white p-5 lg:order-3 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg">Pedidos recientes</h2>
            <Link
              className="text-sm font-bold text-red-800 underline"
              href={`/admin/dashboard/orders?dias=${days}`}
            >
              Ver pedidos del período
            </Link>
          </div>
          <OrdersTable orders={recent} />
        </section>
        <OrderTrend series={series} />
        <TopProducts products={products} />
      </div>
    </div>
  );
}
