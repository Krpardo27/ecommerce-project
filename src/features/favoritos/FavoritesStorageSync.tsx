"use client";

import { useEffect } from "react";
import { FAVORITES_STORAGE, useFavorites } from "./store";

export default function FavoritesStorageSync() {
  useEffect(() => {
    const { sync } = useFavorites.getState();
    function onStorage(event: StorageEvent) {
      if (event.key === FAVORITES_STORAGE || event.key === null) sync();
    }

    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", sync);
    sync();
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", sync);
    };
  }, []);

  return null;
}
