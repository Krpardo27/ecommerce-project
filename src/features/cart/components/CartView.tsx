"use client";

<<<<<<< HEAD
import { useStore } from "@/src/store";
import ProductDetails from "./ProducDetails";
import Heading from "@/src/shared/components/ui/typography/Heading";
import { formatPriceCLP } from "@/src/utils/formatPrice";
import { useMemo } from "react";
import Link from "next/link";

export default function CartView() {
  const cart = useStore((state) => state.cart);

  const total = useMemo(
    () =>
      cart.reduce((acc, item) => {
        const price = item.discountPrice ?? item.price;
        return acc + price * item.quantity;
      }, 0),
    [cart],
  );

  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
      <div className="bg-white rounded-xl shadow-sm p-4 space-y-6">
        <Heading level={1} className="text-2xl font-semibold">
          Carrito de Compras
        </Heading>

        {cart.length === 0 ? (
          <div className="py-20 text-center border-2 border-dashed rounded-lg">
            <p className="text-gray-400">Tu carrito está vacío.</p>
          </div>
        ) : (
          <>
            {/* HEADER TABLA */}
            <div className="grid grid-cols-[80px_1fr_120px_140px_120px_40px] text-sm font-semibold text-gray-500 border-b pb-3">
              <span></span>
              <span>Producto</span>
              <span>Precio</span>
              <span>Cantidad</span>
              <span>Subtotal</span>
              <span></span>
            </div>

            {/* ITEMS */}
            <div className="divide-y">
              {cart.map((item) => (
                <ProductDetails key={item.id} item={item} />
              ))}
            </div>
          </>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-md p-6 h-fit sticky top-24 border border-black/10">
        <Heading level={2} className="text-xl font-semibold mb-6 text-black">
          Resumen del carrito
        </Heading>

        <div className="space-y-5 text-sm">
          {/* SUBTOTAL */}
          <div className="flex justify-between items-center">
            <span className="text-black/80">Subtotal</span>
            <span className="font-semibold text-black">
              {formatPriceCLP(total)}
            </span>
          </div>

          {/* ENVÍO */}
          <div className="flex justify-between items-center">
            <span className="text-black/80">Envío</span>
            <span className="font-semibold text-green-700">Gratis</span>
          </div>

          {/* DIVIDER */}
          <div className="border-t border-black/10 pt-4 flex justify-between items-center text-lg font-bold">
            <span className="text-black">Total</span>
            <span className="text-[#DB4444]">{formatPriceCLP(total)}</span>
          </div>
        </div>

        {/* CTA */}
        <Link
          href={cart.length > 0 ? "/checkout" : "#"}
          className={`
    w-full mt-6 text-center block
    py-4 rounded-lg font-semibold transition-all
    ${cart.length === 0
              ? "bg-gray-300 text-black/50 cursor-not-allowed"
              : "bg-[#DB4444] text-white hover:bg-[#b9322a]"
            }
  `}
        >
          Proceder al pago
        </Link>

        {/* CUPÓN */}
        <div className="mt-6 flex gap-2">
          <input
            type="text"
            placeholder="Código de cupón"
            className="
        flex-1
        border border-black/20
        rounded-lg px-3 py-2 text-sm
        text-black placeholder:text-black/40
        focus:outline-none
        focus:border-[#DB4444]
      "
          />

          <button
            className="
        bg-black text-white
        px-4 py-2 rounded-lg text-sm font-medium
        hover:bg-neutral-800
        transition
      "
          >
            Aplicar
          </button>
        </div>
      </div>
=======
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
        if (!parsed.success) throw new Error("La respuesta de stock no es válida.");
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
                stocks.map(({ productId, stock }) => [productId, stock] as const),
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
>>>>>>> origin/23-nov
    </div>
  );
}
