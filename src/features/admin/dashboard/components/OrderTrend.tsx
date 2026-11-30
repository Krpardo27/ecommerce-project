"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const dateLabel = (date: string) => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

export default function OrderTrend({
  series,
}: {
  series: { day: string; count: number }[];
}) {
  return (
    <section className="min-w-0 rounded-xl border border-zinc-200 bg-white p-5">
      <h2 className="mb-5 text-lg">Pedidos por día</h2>
      {series.some((row) => row.count > 0) ? (
        <div
          className="h-60"
          aria-label="Evolución diaria del número de pedidos"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={series}
              margin={{ left: -18, right: 16, top: 8, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="day"
                tickFormatter={dateLabel}
                minTickGap={24}
                tick={{ fontSize: 12 }}
              />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Line
                dataKey="count"
                name="Pedidos"
                stroke="#ad3030"
                strokeWidth={3}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <p className="text-sm text-zinc-600">
          No hay pedidos para graficar en este período.
        </p>
      )}
    </section>
  );
}
