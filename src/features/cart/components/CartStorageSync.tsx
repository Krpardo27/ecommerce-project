"use client";

import { useEffect } from "react";
import { CART_STORAGE, syncCart } from "@/src/store";

export default function CartStorageSync() {
  useEffect(() => {
    function storage(event: StorageEvent) {
      if (event.key === CART_STORAGE || event.key === null) syncCart();
    }
    syncCart();
    window.addEventListener("storage", storage);
    window.addEventListener("pageshow", syncCart);
    return () => {
      window.removeEventListener("storage", storage);
      window.removeEventListener("pageshow", syncCart);
    };
  }, []);
  return null;
}
