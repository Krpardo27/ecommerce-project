import type { RankedProduct } from "../data";

export default function TopProducts({
  products,
}: {
  products: RankedProduct[];
}) {
  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-5">
      <h2 className="text-lg">Productos más pedidos</h2>
      {products.length ? (
        <ol className="mt-3 divide-y divide-zinc-100">
          {products.map((p, i) => (
            <li key={p.key} className="flex items-center gap-3 py-3 text-sm">
              <span className="text-zinc-500">{i + 1}.</span>
              <span className="min-w-0 flex-1 break-words">{p.name}</span>
              <strong>{p.units.toLocaleString("es-CL")} ud.</strong>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-sm text-zinc-600">
          No hay unidades pedidas en este período.
        </p>
      )}
    </section>
  );
}
