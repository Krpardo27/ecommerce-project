import { connection } from "next/server";
import { prisma } from "@/src/lib/prisma";

export default async function Statistics() {
  await connection();
  const [products, categories] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
  ]);

  return (
    <section
      aria-labelledby="catalogo-cifras"
      className="grid items-center gap-6 bg-neutral-900 px-5 py-7 text-white sm:grid-cols-[4fr_5fr] sm:gap-10 sm:px-8 lg:px-12 lg:py-10"
    >
      <h2
        id="catalogo-cifras"
        className="border-l-2 border-[#e07373] pl-4 text-2xl font-semibold tracking-tight"
      >
        El catálogo en cifras
      </h2>
      <dl className="grid grid-cols-2 divide-x divide-neutral-600 border-t border-neutral-700 pt-5 sm:border-t-0 sm:pt-0">
        {(
          [
            ["Productos", products],
            ["Categorías", categories],
          ] as const
        ).map(([label, count]) => (
          <div key={label} className="min-w-0 px-4 first:pl-0 sm:px-6">
            <dt className="text-sm font-medium text-neutral-300">{label}</dt>
            <dd className="mt-1 break-words font-heading text-3xl font-semibold leading-tight tracking-tight tabular-nums md:text-4xl">
              {count.toLocaleString("es-CL")}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
