import Link from "next/link";
import { FiChevronDown } from "react-icons/fi";

type CategoryLink = { id: number; slug: string; name: string };
export type RootCategory = CategoryLink & { children: readonly CategoryLink[] };

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#ad3030]";
const row = `flex min-h-11 items-center gap-2 px-2 py-2 text-sm font-medium leading-snug text-neutral-900 hover:bg-neutral-50 hover:text-[#ad3030] ${focus}`;
const categoryHref = (slug: string) => `/categoria/${encodeURIComponent(slug)}`;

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
            className={`flex min-h-11 items-center px-2 font-medium underline underline-offset-4 ${focus}`}
            href={categoryHref(slug)}
          >
            Ver todo en {name}
          </Link>
        </li>
        {children.map((child) => (
          <li key={child.id}>
            <Link
              className={`flex min-h-11 items-center px-2 hover:text-[#ad3030] hover:underline ${focus}`}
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

export default function Categories({
  categories,
}: {
  categories: readonly RootCategory[];
}) {
  if (!categories.length) return null;
  return (
    <nav
      aria-labelledby="home-departments"
      className="min-w-0 lg:border-r lg:border-neutral-200 lg:pr-5"
    >
      <h2
        id="home-departments"
        className="mb-2 border-l-[3px] border-[#ad3030] pl-2 text-sm font-semibold tracking-wide text-neutral-900"
      >
        Categorías principales
      </h2>
      <ul className="grid grid-cols-2 items-start gap-x-3 sm:grid-cols-3 lg:grid-cols-1">
        {categories.map((category) => (
          <li key={category.id} className="min-w-0 border-b border-neutral-200">
            <Department category={category} />
          </li>
        ))}
      </ul>
    </nav>
  );
}
