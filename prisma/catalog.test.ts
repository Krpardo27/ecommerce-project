import assert from "node:assert/strict";
import test from "node:test";
import { prepareCatalog } from "./catalog";
import { categories } from "./data/categories";
import { products } from "./data/products";

test("ordena el catálogo por dependencia aunque se invierta la entrada", () => {
  const prepared = prepareCatalog({ categories: [...categories].reverse(), products });
  const seen = new Set<string>();
  for (const row of prepared.categories) {
    if (row.parentSlug) assert.ok(seen.has(row.parentSlug));
    seen.add(row.slug);
  }
  assert.equal(seen.size, categories.length);
});

const first = products[0];
for (const [label, input] of Object.entries({
  "categoría duplicada": { categories: [...categories, categories[0]], products },
  "producto duplicado": { categories, products: [first, first] },
  "producto sin categoría": { categories, products: [{ ...first, categorySlug: "ausente" }] },
  "padre ausente": { categories: [{ ...categories[0], parentSlug: "ausente" }], products: [] },
  "ciclo": { categories: [{ ...categories[0], parentSlug: categories[0].slug }], products: [] },
  "precio fraccionario": { categories, products: [{ ...first, price: 0.5 }] },
  "descuento inválido": { categories, products: [{ ...first, discountPrice: first.price + 1 }] },
})) {
  test(`rechaza ${label}`, () => assert.throws(() => prepareCatalog(input)));
}