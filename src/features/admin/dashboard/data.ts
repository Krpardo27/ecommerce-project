import "server-only";
import { prisma } from "@/src/lib/prisma";
import { dailySeries, periodStart, type Period } from "./period";

export const orderFields = {
  id: true,
  createdAt: true,
  total: true,
  status: true,
} as const;
export type OrderRow = {
  id: string;
  createdAt: Date;
  total: number;
  status: string;
};
export type RankedProduct = { key: string; name: string; units: number };

type Day = { day: string; count: number; pending: number; amount: number };

export async function dashboardData(days: Period) {
  const now = new Date();
  const start = periodStart(days, now);
  const [daily, products, recent] = await prisma.$transaction(
    [
      prisma.$queryRaw<Day[]>`
      SELECT to_char("createdAt", 'YYYY-MM-DD') AS day, count(*)::int AS count,
             (count(*) FILTER (WHERE status = 'pending'))::int AS pending, sum(total) AS amount
      FROM "Order" WHERE "createdAt" BETWEEN ${start} AND ${now}
      GROUP BY 1`,
      prisma.$queryRaw<RankedProduct[]>`
      SELECT COALESCE(l."productId"::text, 'deleted:' || l.name) AS key,
             max(l.name) AS name, sum(l.quantity)::int AS units
      FROM "OrderProduct" l JOIN "Order" o ON o.id = l."orderId"
      WHERE o."createdAt" BETWEEN ${start} AND ${now}
      GROUP BY 1 ORDER BY units DESC, key LIMIT 5`,
      prisma.order.findMany({
        where: { createdAt: { gte: start, lte: now } },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: 5,
        select: orderFields,
      }),
    ],
    { isolationLevel: "RepeatableRead" },
  );
  const totals = daily.reduce(
    (sum, d) => ({
      count: sum.count + d.count,
      pending: sum.pending + d.pending,
      amount: sum.amount + d.amount,
    }),
    { count: 0, pending: 0, amount: 0 },
  );
  return { totals, products, recent, series: dailySeries(start, days, daily) };
}
