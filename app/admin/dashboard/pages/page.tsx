import Link from "next/link";
import { FiExternalLink, FiFileText } from "react-icons/fi";
import {
  catalogPageSize,
  splitCatalogPage,
} from "@/src/features/admin/catalog-query";
import {
  CatalogHeader,
  CatalogPager,
  catalogCard,
} from "@/src/features/admin/catalog-ui";
import {
  adminPagesPath,
  publicPagePath,
  readPageId,
} from "@/src/features/admin/pages/page-schema";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Páginas del sitio" };

const systemPages = [
  ["Inicio", "/"],
  ["Catálogo", "/productos"],
  ["Acerca de nosotros", "/about"],
  ["Contacto", "/contact"],
] as const;

export default async function PagesPage({
  searchParams,
}: PageProps<"/admin/dashboard/pages">) {
  await requireAdmin();
  const before = readPageId((await searchParams).antes);
  const { items, next } = splitCatalogPage(
    await prisma.sitePage.findMany({
      where: before === null ? undefined : { id: { lt: before } },
      take: catalogPageSize + 1,
      orderBy: { id: "desc" },
      select: { id: true, title: true, slug: true, publishedAt: true },
    }),
  );
  return (
    <div className="space-y-5">
      <CatalogHeader
        title="Páginas"
        eyebrow="Contenido"
        description="Crea páginas para la tienda, prepara borradores y publica cuando estén listos."
        action={{ href: `${adminPagesPath}/new`, label: "Nueva página" }}
      />
      <section aria-labelledby="custom-pages" className={catalogCard}>
        <div className="border-b border-zinc-200 p-4 sm:px-6">
          <h2 id="custom-pages" className="font-bold">
            Páginas creadas
          </h2>
        </div>
        {items.length ? (
          <ul className="divide-y divide-zinc-100">
            {items.map(({ id, title, slug, publishedAt }) => (
              <li
                key={id}
                className="flex flex-wrap items-center gap-3 px-4 py-3 sm:px-6"
              >
                <FiFileText
                  aria-hidden="true"
                  className="size-5 shrink-0 text-red-800"
                />
                <div className="min-w-36 flex-1">
                  <Link
                    href={`${adminPagesPath}/${id}`}
                    className="text-sm font-semibold wrap-anywhere hover:underline"
                  >
                    {title}
                  </Link>
                  <p className="text-xs wrap-anywhere text-zinc-600">
                    {publicPagePath(slug)}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2 py-1 text-xs font-semibold ${publishedAt ? "bg-green-50 text-green-800" : "bg-zinc-100 text-zinc-700"}`}
                >
                  {publishedAt ? "Publicada" : "Borrador"}
                </span>
                {publishedAt && (
                  <Link
                    href={publicPagePath(slug)}
                    aria-label={`Ver publicación de ${title}`}
                    className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold underline"
                  >
                    Ver <FiExternalLink aria-hidden="true" />
                  </Link>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="p-6 text-sm text-zinc-600">
            {before === null
              ? "Aún no hay páginas creadas. Usa Nueva página para empezar."
              : "No hay más páginas creadas."}
          </p>
        )}
        <CatalogPager
          path={adminPagesPath}
          query=""
          before={before}
          next={next}
        />
      </section>
      <section
        className={`${catalogCard} p-4 sm:p-6`}
        aria-labelledby="system-pages"
      >
        <h2 id="system-pages" className="font-bold">
          Páginas del sistema
        </h2>
        <p className="mb-3 mt-1 text-sm text-zinc-600">
          Son parte de la tienda y no se reemplazan desde este editor.
        </p>
        <ul className="divide-y divide-zinc-100">
          {systemPages.map(([name, href]) => (
            <li
              key={href}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              <Link className="font-semibold underline" href={href}>
                {name}
              </Link>
              <code className="text-xs text-zinc-600">{href}</code>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
