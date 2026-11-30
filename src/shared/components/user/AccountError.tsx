"use client";

import Link from "next/link";

export default function AccountError({ retry }: { retry: () => void }) {
  return (
    <section className="mx-auto max-w-xl space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
      <h2 className="text-xl font-semibold">No se pudo cargar esta sección</h2>
      <p role="alert">
        Inténtalo de nuevo. Si el problema continúa, vuelve a la tienda.
      </p>
      <div className="flex items-center gap-4">
        <button
          onClick={retry}
          className="rounded-lg bg-zinc-900 px-4 py-3 text-white"
        >
          Reintentar
        </button>
        <Link href="/" className="underline">
          Volver a la tienda
        </Link>
      </div>
    </section>
  );
}
