"use client";

import Link from "next/link";
import { useStore } from "@/src/store";
import { formatPriceCLP as money } from "@/src/utils/formatPrice";
import { lineTotal } from "@/src/features/cart/pricing";
import ProductImage from "@/src/features/products/components/ProductImage";
import InlineSpinner from "@/src/shared/components/ui/InlineSpinner";

export default function CheckoutSummary({ pending }: { pending: string }) {
  const cart = useStore((s) => s.cart);
  const base = cart.reduce((n, i) => n + i.price * i.quantity, 0);
  const total = cart.reduce((n, i) => n + lineTotal(i), 0);
  return (
    <aside
      aria-labelledby="checkout-summary"
      className="min-w-0 space-y-5 rounded-2xl border border-zinc-200 bg-zinc-50 p-5 sm:p-6 lg:sticky lg:top-6 lg:max-h-[calc(100dvh-3rem)] lg:overflow-y-auto"
    >
      <h2 id="checkout-summary" className="scroll-mt-20 text-xl font-semibold">
        Tu pedido
      </h2>
      <ul className="divide-y divide-zinc-200">
        {cart.map((item) => (
          <li key={item.id} className="flex items-center gap-3 py-3">
            <span className="relative size-14 shrink-0 rounded-lg bg-white">
              <ProductImage src={item.image} alt="" sizes="56px" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="wrap-break-word text-sm font-bold">{item.name}</p>
              <p className="text-sm text-zinc-600">
                {item.quantity} × {money(item.discountPrice ?? item.price)}
              </p>
            </div>
            <span className="text-sm font-bold">{money(lineTotal(item))}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 border-t border-zinc-200 pt-4 text-sm tabular-nums">
        <div className="flex justify-between gap-3">
          <dt>Productos sin descuento</dt>
          <dd>{money(base)}</dd>
        </div>
        {base > total && (
          <div className="flex justify-between gap-3 text-green-800">
            <dt>Descuentos</dt>
            <dd>−{money(base - total)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-3">
          <dt>Despacho</dt>
          <dd>Gratis</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-zinc-200 pt-3 text-lg font-bold">
          <dt>Total (CLP)</dt>
          <dd>{money(total)}</dd>
        </div>
      </dl>
      <button
        disabled={!!pending}
        type="submit"
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-3 font-bold text-white hover:bg-zinc-700 disabled:opacity-70"
      >
        {pending && <InlineSpinner />}
        {pending || "Confirmar pedido"}
      </button>
      <p className="text-xs text-zinc-600">
        Se registrará como pendiente. No se realizará ningún cobro.
      </p>
      {!pending && (
        <Link href="/cart" className="text-sm underline">
          Editar carrito
        </Link>
      )}
    </aside>
  );
}
