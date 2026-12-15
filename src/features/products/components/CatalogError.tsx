"use client";

export default function CatalogError({ retry }: { retry: () => void }) {
  return (
    <section
      className="mx-auto max-w-7xl space-y-4 px-4 py-10"
      aria-labelledby="catalog-unavailable"
    >
      <h1 id="catalog-unavailable" className="text-2xl font-semibold">
        No se pudo cargar el catálogo
      </h1>
      <p>Inténtalo de nuevo. Tus filtros se conservarán.</p>
      <button
        type="button"
        onClick={retry}
        className="min-h-11 bg-black px-4 text-white"
      >
        Reintentar
      </button>
    </section>
  );
}
