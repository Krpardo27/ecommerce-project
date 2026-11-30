export const periods = [7, 30, 90] as const;
export type Period = (typeof periods)[number];

export function readPeriod(value: string | string[] | undefined): Period {
  return periods.find((days) => String(days) === value) ?? 30;
}

export function periodStart(days: Period, now = new Date()) {
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() - days + 1,
    ),
  );
}

export function dailySeries(
  start: Date,
  days: Period,
  rows: { day: string; count: number }[],
) {
  const counts = new Map(rows.map((row) => [row.day, row.count]));
  return Array.from({ length: days }, (_, i) => {
    const day = new Date(start.getTime() + i * 86_400_000)
      .toISOString()
      .slice(0, 10);
    return { day, count: counts.get(day) ?? 0 };
  });
}
