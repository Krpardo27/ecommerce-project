import Link from "next/link";
import { FiArrowLeft, FiArrowUpRight } from "react-icons/fi";
import { productsPath } from "../product-form";

type Props = {
  title: string;
  description: string;
  storeHref?: string;
};

export default function ProductEditorHeader({
  title,
  description,
  storeHref,
}: Props) {
  return (
    <header className="space-y-4">
      <Link
        href={productsPath}
        className="inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-semibold text-zinc-600 hover:text-red-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-red-800"
      >
        <FiArrowLeft aria-hidden="true" /> Volver a productos
      </Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="mb-1 text-xs font-bold tracking-widest text-red-800 uppercase">
            Catálogo
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 max-w-prose text-sm wrap-anywhere text-zinc-600 sm:text-base">
            {description}
          </p>
        </div>
        {storeHref && (
          <Link
            href={storeHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-800 shadow-xs hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
          >
            Ver en la tienda <FiArrowUpRight aria-hidden="true" />
          </Link>
        )}
      </div>
    </header>
  );
}
