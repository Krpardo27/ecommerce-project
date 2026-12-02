"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/src/store";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import { cartAvailabilityResponseSchema } from "../availability-schema";
import Link from "next/link";
import { lineTotal } from "../pricing";
import CartLine from "./CartLine";

type AvailabilityData =
  | { status: "ready"; stocks: Map<number, number> }
  | { status: "error" };

type Availability = AvailabilityData | { status: "loading" };

type AvailabilityResult = {
  productIds: string;
  refreshKey: number;
  data: AvailabilityData;
};

export default function CartView() {
  const cart = useStore((state) => state.cart);
  const hydrated = useStore((s) => s.hydrated);
  const [availability, setAvailability] = useState<AvailabilityResult>();
  const [refreshKey, setRefreshKey] = useState(0);
  const productIds = cart.map((item) => item.id).join(",");
  const currentAvailability: Availability =
    !productIds && hydrated
      ? { status: "ready", stocks: new Map() }
      : availability?.productIds === productIds &&
          availability.refreshKey === refreshKey
        ? availability.data
        : { status: "loading" };

  useEffect(() => {
    if (!hydrated || !productIds) return;

    let active = true;
    const requestedIds = productIds;
    const requestedRefreshKey = refreshKey;
    void fetch("/api/catalogo/stock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({
        productIds: productIds.split(",").map(Number),
      }),
    })
      .then(async (response) => {
        if (!response.ok) throw new Error("No se pudo consultar el stock.");
        const parsed = cartAvailabilityResponseSchema.safeParse(
          await response.json(),
        );
        if (!parsed.success)
          throw new Error("La respuesta de stock no es válida.");
        return parsed.data.stocks;
      })
      .then((stocks) => {
        if (active)
          setAvailability({
            productIds: requestedIds,
            refreshKey: requestedRefreshKey,
            data: {
              status: "ready",
              stocks: new Map(
                stocks.map(
                  ({ productId, stock }) => [productId, stock] as const,
                ),
              ),
            },
          });
      })
      .catch(() => {
        if (active)
          setAvailability({
            productIds: requestedIds,
            refreshKey: requestedRefreshKey,
            data: { status: "error" },
          });
      });

    return () => {
      active = false;
    };
  }, [hydrated, productIds, refreshKey]);

  useEffect(() => {
    function refreshWhenVisible() {
      if (document.visibilityState === "visible")
        setRefreshKey((key) => key + 1);
    }
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, []);

  const units = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + lineTotal(item), 0);

  return (
    <div className="space-y-8 text-neutral-950">
      <header className="flex flex-wrap items-baseline justify-between gap-3 border-b border-neutral-300 pb-5">
        <h1 className="text-3xl font-semibold tracking-tight">Tu carrito</h1>
        {hydrated && units > 0 && (
          <p className="text-sm text-neutral-600" role="status">
            {units} {units === 1 ? "unidad" : "unidades"}
          </p>
        )}
      </header>

      {!hydrated ? (
        <p role="status" className="text-neutral-600">
          Cargando carrito…
        </p>
      ) : cart.length === 0 ? (
        <div className="space-y-3">
          <p role="status">Tu carrito está vacío.</p>
          <Link
            href="/productos"
            className="inline-flex min-h-11 items-center font-medium underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            Explorar el catálogo
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] xl:gap-16">
          {currentAvailability.status === "loading" && (
            <p role="status" className="text-sm text-neutral-600 lg:col-span-2">
              Consultando disponibilidad actual…
            </p>
          )}
          {currentAvailability.status === "error" && (
            <p role="alert" className="text-sm text-red-800 lg:col-span-2">
              No se pudo consultar la disponibilidad. Los aumentos de cantidad
              están deshabilitados.{" "}
              <button
                type="button"
                className="font-semibold underline underline-offset-2"
                onClick={() => setRefreshKey((key) => key + 1)}
              >
                Reintentar
              </button>
            </p>
          )}
          <ul
            role="list"
            aria-label="Productos en el carrito"
            className="min-w-0 divide-y divide-neutral-200"
          >
            {cart.map((item) => (
              <CartLine
                key={item.id}
                item={item}
                availableStock={
                  currentAvailability.status === "ready"
                    ? (currentAvailability.stocks.get(item.id) ?? 0)
                    : null
                }
              />
            ))}
          </ul>

          <aside
            aria-labelledby="cart-summary"
            className="bg-neutral-50 p-6 lg:sticky lg:top-24"
          >
            <h2
              id="cart-summary"
              className="text-xl font-semibold tracking-tight"
            >
              Resumen del pedido
            </h2>
            <dl className="mt-6 space-y-3 text-sm tabular-nums">
              <div className="flex justify-between gap-4">
                <dt>Subtotal</dt>
                <dd>{formatPriceCLP(subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Envío</dt>
                <dd>Gratis</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-neutral-300 pt-4 font-semibold">
                <dt>
                  Total <span className="text-xs font-normal">(CLP)</span>
                </dt>
                <dd className="text-xl">{formatPriceCLP(subtotal)}</dd>
              </div>
            </dl>
            <Link
              href="/checkout"
              className="mt-6 block bg-neutral-950 px-4 py-3 text-center font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-950"
            >
              Continuar al envío
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
