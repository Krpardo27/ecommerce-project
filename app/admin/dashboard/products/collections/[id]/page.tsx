import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import {
  catalogPageSize,
  matchCatalogName,
  readCatalogQuery,
  splitCatalogPage,
} from "@/src/features/admin/catalog-query";
import {
  CatalogHeader,
  CatalogPager,
  CatalogSearch,
  catalogCard,
} from "@/src/features/admin/catalog-ui";
import {
  changeCollectionProduct,
  deleteCollection,
  updateCollection,
} from "@/src/features/admin/collections/actions";
import { collectionsPath } from "@/src/features/admin/collections/collection-form";
import {
  AddCollectionProduct,
  CollectionNameForm,
  DeleteCollectionForm,
  RemoveCollectionProduct,
} from "@/src/features/admin/collections/CollectionForms";
import {
  parseProductId,
  productsPath,
} from "@/src/features/admin/products/product-form";
import { requireAdmin } from "@/src/lib/auth-server";
import { prisma } from "@/src/lib/prisma";

export const metadata = { title: "Editar colección" };

export default async function EditCollectionPage({
  params,
  searchParams,
}: PageProps<"/admin/dashboard/products/collections/[id]">) {
  await requireAdmin();
  const id = parseProductId((await params).id);
  if (id === null) notFound();
  const collection = await prisma.collection.findUnique({
    where: { id },
    select: { name: true, slug: true, _count: { select: { products: true } } },
  });
  if (!collection) notFound();
  const search = await searchParams;
  const before = parseProductId(search.antes);
  const query = readCatalogQuery(search.q);
  const term = matchCatalogName(query);
  const path = `${collectionsPath}/${id}`;
  const [members, candidates] = await Promise.all([
    prisma.product.findMany({
      where: {
        id: before === null ? undefined : { lt: before },
        collections: { some: { collectionId: id } },
      },
      select: { id: true, name: true },
      orderBy: { id: "desc" },
      take: catalogPageSize + 1,
    }),
    prisma.product.findMany({
      where: {
        OR: term ? [{ name: term }, { sku: term }] : undefined,
        collections: { none: { collectionId: id } },
      },
      select: { id: true, name: true },
      orderBy: [{ name: "asc" }, { id: "asc" }],
      take: 16,
    }),
  ]);
  const { items, next } = splitCatalogPage(members);
  const removeAction = changeCollectionProduct.bind(null, id, "remove");

  return (
    <div className="space-y-5">
      <Link
        href={collectionsPath}
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold hover:underline"
      >
        <FiArrowLeft aria-hidden="true" />
        Volver a colecciones
      </Link>
      <CatalogHeader title="Editar colección" description={collection.name} />
      <div className={`${catalogCard} p-4 sm:p-6`}>
        <CollectionNameForm
          key={id}
          action={updateCollection.bind(null, id)}
          name={collection.name}
          slug={collection.slug}
        />
      </div>
      <section aria-labelledby="collection-products" className={catalogCard}>
        <div className="space-y-4 p-4 sm:p-6">
          <h2 id="collection-products" className="font-bold">
            Productos de la colección ({collection._count.products})
          </h2>
          <CatalogSearch
            path={path}
            value={query}
            label="Buscar por nombre o SKU para agregar"
          />
          <AddCollectionProduct
            action={changeCollectionProduct.bind(null, id, "add")}
            products={candidates.slice(0, 15)}
          />
          {candidates.length === 0 && (
            <p className="text-sm text-zinc-600">
              No hay productos disponibles{query ? " para esa búsqueda" : ""}.
            </p>
          )}
          {candidates.length > 15 && (
            <p className="text-sm text-zinc-600">
              Se muestran los primeros 15 resultados. Usa la búsqueda para
              encontrar otros.
            </p>
          )}
        </div>
        {items.length ? (
          <ul className="divide-y divide-zinc-100 border-t border-zinc-200">
            {items.map((product) => (
              <li
                key={product.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6"
              >
                <Link
                  href={`${productsPath}/${product.id}`}
                  className="text-sm font-semibold wrap-anywhere hover:underline"
                >
                  {product.name}
                </Link>
                <RemoveCollectionProduct
                  action={removeAction}
                  product={product}
                />
              </li>
            ))}
          </ul>
        ) : (
          <p className="border-t border-zinc-200 px-4 py-6 text-center text-sm text-zinc-600">
            {before === null
              ? "Todavía no hay productos en esta colección."
              : "No hay más productos en esta página."}
          </p>
        )}
        <CatalogPager path={path} query={query} before={before} next={next} />
      </section>
      <DeleteCollectionForm
        key={`delete-${id}`}
        action={deleteCollection.bind(null, id)}
        collectionName={collection.name}
      />
    </div>
  );
}
