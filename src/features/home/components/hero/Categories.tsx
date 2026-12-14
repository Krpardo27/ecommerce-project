import Link from "next/link";
import { FiChevronDown } from "react-icons/fi";

type CategoryLink = { id: number; slug: string; name: string };
export type RootCategory = CategoryLink & { children: readonly CategoryLink[] };

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#ad3030]";
const row = `flex min-h-11 items-center gap-2 px-2 py-2 text-sm font-medium leading-snug wrap-anywhere text-neutral-900 hover:bg-neutral-50 hover:text-[#ad3030] ${focus}`;
const categoryHref = (slug: string) => `/categoria/${encodeURIComponent(slug)}`;
const title = "Categorías principales";

function Department({ category }: { category: RootCategory }) {
  const { name, slug, children } = category;
  if (!children.length)
    return (
      <Link className={row} href={categoryHref(slug)}>
        {name}
      </Link>
    );

  return (
    <details className="group">
      <summary
        className={`${row} cursor-pointer list-none justify-between group-open:text-[#ad3030] [&::-webkit-details-marker]:hidden`}
      >
        {name}
        <FiChevronDown
          aria-hidden="true"
          className="size-4 shrink-0 group-open:rotate-180"
        />
      </summary>
      <ul className="mb-2 ml-2 border-l-2 border-neutral-200 pl-2 text-sm text-neutral-700">
        <li>
          <Link
            className={`flex min-h-11 items-center px-2 font-medium wrap-anywhere underline underline-offset-4 ${focus}`}
            href={categoryHref(slug)}
          >
            Ver todo en {name}
          </Link>
        </li>
        {children.map((child) => (
          <li key={child.id}>
            <Link
              className={`flex min-h-11 items-center px-2 wrap-anywhere hover:text-[#ad3030] hover:underline ${focus}`}
              href={categoryHref(child.slug)}
            >
              {child.name}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

function DepartmentList({
  categories,
}: {
  categories: readonly RootCategory[];
}) {
  return (
    <ul>
      {categories.map((category) => (
        <li key={category.id} className="min-w-0 border-b border-neutral-200">
          <Department category={category} />
        </li>
      ))}
    </ul>
  );
}

export default function Categories({
  categories,
}: {
  categories: readonly RootCategory[];
}) {
  if (!categories.length) return null;
  return (
    <nav
      aria-label={title}
      className="min-w-0 lg:border-r lg:border-neutral-200 lg:pr-5"
    >
      <details className="group/departments rounded-lg border border-neutral-300 bg-white lg:hidden">
        <summary
          className={`cursor-pointer list-none rounded-lg bg-neutral-50 px-3 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 active:bg-neutral-200 group-open/departments:rounded-b-none group-open/departments:bg-red-50 group-open/departments:text-[#ad3030] [&::-webkit-details-marker]:hidden ${focus}`}
        >
          <h2 className="flex min-h-12 items-center justify-between gap-3 py-2">
            {title}
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-full bg-neutral-200 group-open/departments:bg-red-100"
            >
              <FiChevronDown className="size-4 motion-safe:transition-transform group-open/departments:rotate-180" />
            </span>
          </h2>
        </summary>
        <div className="border-t border-neutral-200 px-2 pb-2">
          <DepartmentList categories={categories} />
        </div>
      </details>
      <div className="hidden lg:block">
        <h2 className="mb-2 border-l-[3px] border-[#ad3030] pl-2 text-sm font-semibold tracking-wide text-neutral-900">
          {title}
        </h2>
        <DepartmentList categories={categories} />
      </div>
    </nav>
  );
}
