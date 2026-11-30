"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createOrder, prepareCheckout } from "@/actions/create-order-action";
import { clearConfirmedCart, syncCart, useStore } from "@/src/store";
import type { CheckoutInput } from "./schema";

export function useCheckout() {
  const router = useRouter();
  const key = useStore((s) => s.requestKey);
  const attempt = useRef<AbortController | null>(null);
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState("");
  useEffect(() => () => attempt.current?.abort(), []);

  async function submit(delivery: CheckoutInput) {
    if (attempt.current || receipt) return;
    syncCart();
    const { cart, requestKey } = useStore.getState();
    if (!requestKey || !cart.length || requestKey !== key) {
      setError("El carrito cambió. Revisa el resumen antes de confirmar.");
      return;
    }
    const controller = new AbortController();
    const { signal } = controller;
    attempt.current = controller;
    setError("");
    setPending("Preparando pedido…");
    const timeout = window.setTimeout(() => {
      controller.abort();
      attempt.current = null;
      setPending("");
      setError(
        "No se recibió la confirmación a tiempo. Consulta tus pedidos o reintenta con los mismos datos y carrito.",
      );
    }, 30_000);
    signal.addEventListener("abort", () => window.clearTimeout(timeout), {
      once: true,
    });

    try {
      if (navigator.locks)
        await navigator.locks.request("checkout-owner", { signal }, () =>
          prepareCheckout(),
        );
      else await prepareCheckout();
      if (signal.aborted) return;
      syncCart();
      if (useStore.getState().requestKey !== requestKey) {
        setError(
          "El carrito cambió durante la preparación. Revisa los productos antes de continuar.",
        );
        return;
      }
      setPending("Confirmando pedido…");
      const response = await createOrder({
        ...delivery,
        requestKey,
        items: cart.map((i) => ({
          productId: i.id,
          quantity: i.quantity,
          expectedPrice: i.discountPrice ?? i.price,
        })),
      });
      if (signal.aborted) return;
      if (!response.orderId) {
        setError(response.error ?? "No se pudo confirmar el pedido.");
        return;
      }
      const href = `/mi-cuenta/pedidos/comprobante?id=${encodeURIComponent(response.orderId)}`;
      setReceipt(href);
      clearConfirmedCart(requestKey);
      router.replace(href);
    } catch {
      if (!signal.aborted)
        setError(
          "No se pudo confirmar el pedido. Puedes reintentar con los mismos datos.",
        );
    } finally {
      if (!signal.aborted) {
        controller.abort();
        attempt.current = null;
        setPending("");
      }
    }
  }
  return { submit, pending, error, receipt };
}
