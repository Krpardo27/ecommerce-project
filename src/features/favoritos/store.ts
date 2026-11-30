"use client";

import { create } from "zustand";
import { isProductId } from "./product-ids";

export const FAVORITES_STORAGE = "exclusive-favorites-v1";

type Favorites = {
  ids: number[];
  hydrated: boolean;
  sync: () => void;
  setSaved: (id: number, saved: boolean) => void;
};

function readIds(raw: string | null): number[] {
  try {
    const state = JSON.parse(raw ?? "null")?.state;
    const ids: unknown[] = Array.isArray(state?.ids)
      ? state.ids
      : Array.isArray(state?.items)
        ? state.items.map((item: { id?: unknown } | null) => item?.id)
        : [];
    return [...new Set(ids.filter(isProductId))];
  } catch {
    return [];
  }
}

export function createFavoritesStore(
  getStorage: () => Pick<Storage, "getItem" | "setItem">,
) {
  let snapshot: string | null | undefined;

  return create<Favorites>()((set, get) => {
    function sync() {
      try {
        const raw = getStorage().getItem(FAVORITES_STORAGE);
        if (raw !== snapshot) {
          snapshot = raw;
          set({ ids: readIds(raw), hydrated: true });
          return;
        }
      } catch {
        // Keep the in-memory list when local storage is unavailable.
      }
      if (!get().hydrated) set({ hydrated: true });
    }

    function setSaved(id: number, saved: boolean) {
      if (!isProductId(id)) return;
      sync();
      const { ids } = get();
      if (ids.includes(id) === saved) return;
      const nextIds = saved
        ? [...ids, id]
        : ids.filter((savedId) => savedId !== id);
      const raw = JSON.stringify({ state: { ids: nextIds }, version: 1 });
      try {
        getStorage().setItem(FAVORITES_STORAGE, raw);
        snapshot = raw;
      } catch {
        // The action still works for the current visit.
      }
      set({ ids: nextIds });
    }

    return {
      ids: [],
      hydrated: false,
      sync,
      setSaved,
    };
  });
}

export const useFavorites = createFavoritesStore(() => window.localStorage);
