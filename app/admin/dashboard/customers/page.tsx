import Link from "next/link";
import { matchCatalogName } from "@/src/features/admin/catalog-query";
import {
  catalogPageIndex,
  catalogTableHref,
  readCatalogTableQuery,
} from "@/src/features/admin/catalog-table-query";
import {
  CatalogHeader,
  CatalogSearch,
  catalogCard,
} from "@/src/features/admin/catalog-ui";
import type { Prisma } from "@/src/generated/prisma/client";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Clientes" };

const path = "/admin/dashboard/customers";
const date = new Intl.DateTimeFormat("es-CL", {
  dateStyle: "medium",
  timeZone: "America/Santiago",
});

export default async function CustomersPage({
  searchParams,
}: PageProps<"/admin/dashboard/customers">) {
  await requireAdmin();
  const options = readCatalogTableQuery(await searchParams, []);
  const term = matchCatalogName(options.query);
  const where: Prisma.UserWhereInput = {
    AND: [
      { OR: [{ role: "user" }, { role: null }] },
      ...(term ? [{ OR: [{ name: term }, { email: term }] }] : []),
    ],
  };

  const { total, page, customers } = await prisma.$transaction(
    async (db) => {
      const total = await db.user.count({ where });
      const page = catalogPageIndex(
        options.requestedPageIndex,
        total,
        options.pageSize,
      );
      const customers = total
        ? await db.user.findMany({
            where,
            orderBy: [{ createdAt: "desc" }, { id: "desc" }],
            skip: page * options.pageSize,
            take: options.pageSize,
            select: {
              id: true,
              name: true,
              email: true,
              emailVerified: true,
              createdAt: true,
            },
          })
        : [];
      return { total, page, customers };
    },
    { isolationLevel: "RepeatableRead" },
  );
  const pages = Math.ceil(total / options.pageSize);

  return (
    <div className="space-y-5">
      <CatalogHeader
        eyebrow="Administración"
        title="Clientes"
        description="Consulta las cuentas registradas en la tienda, incluso si aún no han comprado."
      />
      <section aria-label="Directorio de clientes" className={catalogCard}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 sm:px-6">
          <CatalogSearch
            path={path}
            value={options.query}
            label="Buscar por nombre o correo"
          />
          <p className="text-sm text-zinc-600">
            {total} {total === 1 ? "cliente" : "clientes"}
          </p>
        </div>
        {customers.length ? (
          <ul className="divide-y divide-zinc-100">
            {customers.map((customer) => (
              <li
                key={customer.id}
                className="grid min-w-0 items-center gap-2 px-4 py-3 text-sm sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-5 sm:px-6"
              >
                <div className="min-w-0 wrap-anywhere">
                  <p className="font-semibold text-zinc-900">{customer.name}</p>
                  <p className="text-zinc-600">{customer.email}</p>
                </div>
                <span
                  className={`w-fit rounded-full px-2.5 py-1 text-xs font-medium ${customer.emailVerified ? "bg-emerald-50 text-emerald-800" : "bg-amber-50 text-amber-900"}`}
                >
                  {customer.emailVerified
                    ? "Correo verificado"
                    : "Correo pendiente de verificar"}
                </span>
                <time
                  dateTime={customer.createdAt.toISOString()}
                  className="text-zinc-600"
                >
                  {date.format(customer.createdAt)}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-10 text-center text-sm text-zinc-600">
            {options.query
              ? "No hay clientes que coincidan con la búsqueda."
              : "Todavía no hay cuentas de cliente registradas."}
          </p>
        )}
        {pages > 1 && (
          <nav
            aria-label="Paginación de clientes"
            className="flex flex-wrap items-center justify-end gap-4 border-t border-zinc-200 px-4 py-3 text-sm sm:px-6"
          >
            <span>
              Página {page + 1} de {pages}
            </span>
            {page > 0 && (
              <Link
                className="inline-flex min-h-11 items-center underline"
                href={catalogTableHref(path, options, page - 1)}
              >
                Anterior
              </Link>
            )}
            {page + 1 < pages && (
              <Link
                className="inline-flex min-h-11 items-center underline"
                href={catalogTableHref(path, options, page + 1)}
              >
                Siguiente
              </Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
