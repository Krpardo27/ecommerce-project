import CategoriesSectionClient from "./CategoriesSectionClient";
import SectionHeading from "../SectionHeading";

export type HomeCategory = { id: number; name: string; slug: string };

export default function CategoriesSection({
  categories,
}: {
  categories: readonly HomeCategory[];
}) {
  if (!categories.length) return null;
  return (
    <section
      aria-labelledby="home-categories"
      className="mx-auto w-full max-w-7xl space-y-5 border-y border-neutral-200 py-8"
    >
      <SectionHeading
        id="home-categories"
        label="Categorías"
        title="Busca por categoría"
      />
      <CategoriesSectionClient categories={categories} />
    </section>
  );
}
