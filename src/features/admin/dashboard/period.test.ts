import assert from "node:assert/strict";
import { test } from "node:test";
import { dailySeries, periodStart, readPeriod } from "./period";

test("el período incluye hoy y rellena días sin pedidos incluso al cambiar de año", () => {
  const start = periodStart(7, new Date("2026-01-02T23:59:59Z"));
  const series = dailySeries(start, 7, [{ day: "2025-12-31", count: 3 }]);
  assert.deepEqual(series[0], { day: "2025-12-27", count: 0 });
  assert.deepEqual(series[4], { day: "2025-12-31", count: 3 });
  assert.deepEqual(series.at(-1), { day: "2026-01-02", count: 0 });
  assert.equal(readPeriod("90"), 90);
  assert.equal(readPeriod(["7", "90"]), 30);
});
