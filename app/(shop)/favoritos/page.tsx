<<<<<<< HEAD
import React from 'react'

export default function FavoritesPage() {
  return (
    <div>FavoritesPage</div>
  )
=======
"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FiHeart, FiX } from "react-icons/fi";
import type { Product } from "@/src/generated/prisma/client";
import { FAVORITES_BATCH_SIZE } from "@/src/features/favoritos/product-ids";
import { useFavorites } from "@/src/features/favoritos/store";
import ProductImage from "@/src/features/products/components/ProductImage";

type FavoriteProduct = Pick<Product, "id" | "slug" | "name" | "image">;
type Lookup = {
  ids: number[];
  attempt: number;
  failed: boolean;
  products: Map<number, FavoriteProduct>;
};

async function loadProducts(ids: number[], signal: AbortSignal) {
  const products = new Map<number, FavoriteProduct>();
  for (let i = 0; i < ids.length; i += FAVORITES_BATCH_SIZE) {
    const batch = ids.slice(i, i + FAVORITES_BATCH_SIZE);
    const response = await fetch(
      `/api/catalogo/favoritos?ids=${batch.join(",")}`,
      {
        signal,
        cache: "no-store",
        credentials: "omit",
      },
    );
    if (!response.ok) throw new Error("No se pudieron cargar los favoritos.");
    const rows: FavoriteProduct[] = await response.json();
    for (const product of rows) products.set(product.id, product);
  }
  return products;
}

export default function FavoritesPage() {
  const { ids, hydrated, setSaved } = useFavorites();
  const [attempt, setAttempt] = useState(0);
  const [lookup, setLookup] = useState<Lookup | null>(null);
  const catalogLink = useRef<HTMLAnchorElement>(null);
  const removeButtons = useRef(new Map<number, HTMLButtonElement>());
  const empty = hydrated && ids.length === 0;
  const settled = lookup?.ids === ids && lookup.attempt === attempt;
  const failed = settled && lookup.failed;

  useEffect(() => {
    if (!ids.length) return;
    const controller = new AbortController();
    void loadProducts(ids, controller.signal).then(
      (products) => {
        if (!controller.signal.aborted)
          setLookup({ ids, attempt, failed: false, products });
      },
      () => {
        if (!controller.signal.aborted) {
          setLookup((previous) => ({
            ids,
            attempt,
            failed: true,
            products: previous?.products ?? new Map(),
          }));
        }
      },
    );
    return () => controller.abort();
  }, [ids, attempt]);

  function removeFavorite(id: number, index: number) {
    const neighbor = ids[index + 1] ?? ids[index - 1];
    (removeButtons.current.get(neighbor) ?? catalogLink.current)?.focus();
    setSaved(id, false);
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-semibold text-neutral-900">Favoritos</h1>
        <p role="status" className="text-sm text-neutral-600">
          {hydrated && !empty && (
            <span className="rounded-full bg-neutral-100 px-3 py-1">
              {ids.length}{" "}
              {ids.length === 1 ? "producto guardado" : "productos guardados"}
            </span>
          )}
          {empty && (
            <span className="sr-only">No tienes productos guardados.</span>
          )}
          {!hydrated && "Cargando favoritos…"}
        </p>
      </div>
      <p className="mt-2 text-sm text-neutral-600">
        Esta lista se guarda en este navegador, no en tu cuenta.
      </p>

      {failed && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-lg border border-neutral-200 p-4 text-sm">
          <p role="alert">
            No se pudo consultar el catálogo. Tus favoritos siguen guardados.
          </p>
          <button
            type="button"
            className="font-semibold underline underline-offset-4"
            onClick={() => setAttempt((value) => value + 1)}
          >
            Reintentar
          </button>
        </div>
      )}

      {hydrated && !empty && (
        <ul
          aria-label="Productos guardados"
          className="mt-6 divide-y divide-neutral-200 rounded-xl border border-neutral-200 px-3 sm:px-5"
        >
          {ids.map((id, index) => {
            const product = lookup?.products.get(id);
            return (
              <li key={id} className="flex items-center gap-2 py-3 sm:gap-4">
                {product ? (
                  <Link
                    href={`/productos/${encodeURIComponent(product.slug)}`}
                    className="group flex min-w-0 flex-1 items-center gap-3 rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 sm:gap-4"
                  >
                    <span className="relative block size-16 shrink-0 overflow-hidden rounded-lg bg-neutral-100 sm:size-24">
                      <ProductImage
                        src={product.image}
                        alt=""
                        sizes="(max-width: 639px) 64px, 96px"
                      />
                    </span>
                    <span className="wrap-break-word font-semibold text-neutral-900 underline-offset-4 group-hover:underline">
                      {product.name}
                    </span>
                  </Link>
                ) : (
                  <span className="flex min-h-16 flex-1 items-center text-sm text-neutral-600">
                    {!settled
                      ? "Cargando producto…"
                      : failed
                        ? "No se pudo consultar este producto"
                        : "Producto ya no disponible"}
                  </span>
                )}
                <button
                  ref={(node) => {
                    if (node) removeButtons.current.set(id, node);
                    else removeButtons.current.delete(id);
                  }}
                  type="button"
                  aria-label={`Quitar de favoritos: ${product?.name ?? `producto guardado ${index + 1}`}`}
                  className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1 rounded-lg px-2 text-sm font-semibold text-neutral-700 hover:bg-red-50 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
                  onClick={() => removeFavorite(id, index)}
                >
                  <FiX aria-hidden="true" className="hidden size-5 sm:block" />
                  Quitar
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <div
        className={
          empty
            ? "mt-6 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-10 text-center"
            : "mt-6"
        }
      >
        {empty && (
          <>
            <FiHeart
              aria-hidden="true"
              className="mx-auto mb-3 size-7 text-neutral-600"
            />
            <h2 className="text-xl font-semibold text-neutral-900">
              Todavía no tienes favoritos
            </h2>
            <p className="mb-5 mt-2 text-sm text-neutral-600">
              Toca el corazón de un producto para volver a encontrarlo aquí.
            </p>
          </>
        )}
        <Link
          ref={catalogLink}
          className="inline-flex min-h-11 items-center rounded-lg bg-neutral-900 px-4 text-sm font-semibold text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
          href="/productos"
        >
          Explorar catálogo
        </Link>
      </div>
    </section>
  );
>>>>>>> origin/23-nov
}
