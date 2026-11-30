import assert from "node:assert/strict";
import { test } from "node:test";
import { FAVORITES_BATCH_SIZE, parseProductIds } from "./product-ids";
import { createFavoritesStore } from "./store";

function storage(initial: string | null = null) {
  let raw = initial;
  return {
    getItem: () => raw,
    setItem: (_key: string, value: string) => {
      raw = value;
    },
    clear: () => {
      raw = null;
    },
  };
}

test("loads legacy favorites without discarding valid IDs alongside invalid entries", () => {
  const local = storage(
    JSON.stringify({
      state: {
        items: [
          { id: 2, slug: "antiguo" },
          null,
          { id: -1 },
          { id: 2 },
          { id: 3 },
        ],
      },
    }),
  );
  const store = createFavoritesStore(() => local);
  assert.equal(store.getState().hydrated, false);
  store.getState().sync();
  assert.equal(store.getState().hydrated, true);
  assert.deepEqual(store.getState().ids, [2, 3]);

  store.getState().setSaved(2, false);
  const reopened = createFavoritesStore(() => local);
  reopened.getState().sync();
  assert.deepEqual(reopened.getState().ids, [3]);
});

test("applies explicit actions to the latest stored list across tabs", () => {
  const local = storage();
  const first = createFavoritesStore(() => local);
  const second = createFavoritesStore(() => local);
  second.getState().sync();
  first.getState().setSaved(1, true);
  second.getState().setSaved(1, true);
  first.getState().setSaved(2, true);
  second.getState().setSaved(1, false);
  second.getState().setSaved(1, false);
  assert.deepEqual(second.getState().ids, [2]);
  first.getState().sync();
  assert.deepEqual(first.getState().ids, [2]);
  local.clear();
  first.getState().sync();
  assert.deepEqual(first.getState().ids, []);
});

test("remains usable during a visit if storage cannot be accessed", () => {
  const store = createFavoritesStore(() => {
    throw new Error("Storage blocked");
  });
  store.getState().sync();
  assert.equal(store.getState().hydrated, true);
  store.getState().setSaved(1, true);
  store.getState().sync();
  assert.deepEqual(store.getState().ids, [1]);
});

test("rejects malformed or excessive catalog lookups and deduplicates valid IDs", () => {
  assert.deepEqual(parseProductIds("2,1,2,2147483647"), [2, 1, 2147483647]);
  for (const raw of [
    null,
    "",
    "1,,2",
    "-1",
    "0",
    "1e2",
    "2147483648",
    "1,".repeat(FAVORITES_BATCH_SIZE) + "1",
  ]) {
    assert.equal(parseProductIds(raw), null);
  }
});
