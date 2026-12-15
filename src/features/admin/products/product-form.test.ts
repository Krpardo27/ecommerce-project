import assert from "node:assert/strict";
import test from "node:test";
import { parseProductId, productSlug, readProductForm } from "./product-form";
import { encodeProductInformation } from "@/src/features/products/product-information";

function form(overrides: Record<string, string> = {}) {
  const result = new FormData();
  for (const [key, value] of Object.entries({
    name: "  Lámpara Ñuble  ",
    description: " Lámpara de escritorio ",
    price: "19000",
    discountPrice: "",
    image: "/images/home/lampara.webp",
    categoryId: "7",
    stock: "0",
    ...overrides,
  }))
    result.set(key, value);
  return result;
}

test("convierte el formulario a campos de Prisma y permite quitar una oferta", () => {
  const result = readProductForm(form());
  assert.deepEqual(result, {
    data: {
      name: "Lámpara Ñuble",
      sku: null,
      description: "Lámpara de escritorio",
      descriptionDocument: null,
      shortDescription: null,
      specifications: null,
      features: null,
      compatibility: null,
      boxContents: null,
      warranty: null,
      price: 19000,
      discountPrice: null,
      image: "/images/home/lampara.webp",
      gallery: [],
      categoryId: 7,
      stock: 0,
    },
  });

  if ("data" in result)
    assert.equal(productSlug(result.data.name), "lampara-nuble");
});

test("normaliza SKU antes de persistir y señala un formato inválido", () => {
  const result = readProductForm(form({ sku: "  ab-123_1 " }));
  assert.ok("data" in result);
  assert.equal(result.data.sku, "AB-123_1");
  const invalid = readProductForm(form({ sku: "AB 123" }));
  assert.ok("fieldErrors" in invalid && invalid.fieldErrors.sku?.length);
});

test("valida los apartados opcionales por separado y permite vaciarlos", () => {
  const valid = readProductForm(form({ specifications: "  Socket AM5\nDDR5  ", compatibility: "AMD Ryzen", warranty: " " }));
  assert.ok("data" in valid);
  assert.equal(valid.data.specifications, "Socket AM5\nDDR5");
  assert.equal(valid.data.compatibility, "AMD Ryzen");
  assert.equal(valid.data.warranty, null);

  const max = "a".repeat(3000);
  assert.ok("data" in readProductForm(form({ warranty: max })));
  const invalid = readProductForm(form({ warranty: `${max}a` }));
  assert.ok("fieldErrors" in invalid && invalid.fieldErrors.warranty?.length);

  const rich = (content: object[]) => encodeProductInformation(JSON.stringify({ type: "doc", content }));
  const formatted = (text: string) => rich([{ type: "paragraph", content: [{ type: "text", text, marks: [{ type: "bold" }] }] }]);
  assert.ok("data" in readProductForm(form({ warranty: formatted(max) })));
  const tooLong = readProductForm(form({ warranty: formatted(`${max}a`) }));
  assert.ok("fieldErrors" in tooLong && tooLong.fieldErrors.warranty?.length);
  const cleared = readProductForm(form({ warranty: rich([{ type: "paragraph" }]) }));
  assert.ok("data" in cleared);
  assert.equal(cleared.data.warranty, null);

  const bad = readProductForm(form({ warranty: rich([{ type: "image" }]) }));
  assert.ok("fieldErrors" in bad && bad.fieldErrors.warranty?.length);
});

test("deriva el texto de búsqueda del documento Tiptap y rechaza nodos no admitidos", () => {
  const rich = JSON.stringify({ type: "doc", content: [
    { type: "heading", attrs: { level: 3 }, content: [{ type: "text", text: "Características" }] },
    { type: "bulletList", content: [{ type: "listItem", content: [
      { type: "paragraph", content: [{ type: "text", text: "DDR5", marks: [{ type: "bold" }] }] },
    ] }] },
  ] });
  const valid = readProductForm(form({ description: "texto ajeno", descriptionDocument: rich }));
  assert.ok("data" in valid);
  assert.equal(valid.data.description, "Características\nDDR5");
  assert.deepEqual(JSON.parse(valid.data.descriptionDocument ?? "null"), JSON.parse(rich));

  const invalid = readProductForm(form({ descriptionDocument: '{"type":"doc","content":[{"type":"image","attrs":{"src":"https://example.invalid/image"}}]}' }));
  assert.ok("fieldErrors" in invalid && invalid.fieldErrors.descriptionDocument?.length);
});

test("guarda el resumen separado de la descripción larga y limita su longitud", () => {
  const result = readProductForm(form({ shortDescription: "  Luz regulable.  ", description: "Lámpara de escritorio.\n\nIncluye base." }));
  assert.ok("data" in result);
  assert.equal(result.data.shortDescription, "Luz regulable.");
  assert.equal(result.data.description, "Lámpara de escritorio.\n\nIncluye base.");
  const tooLong = readProductForm(form({ shortDescription: "a".repeat(241) }));
  assert.ok("fieldErrors" in tooLong && tooLong.fieldErrors.shortDescription?.length);
});

test("acepta cinco imágenes del sitio o de la cuenta y rechaza galerías inválidas", () => {
  const cloud = "https://res.cloudinary.com/kpardo-cloud/image/upload/v1/ecommerce-products/abc.png";
  const gallery = [cloud, "/images/a.png", "/images/b.webp", "/images/c.jpg"];
  assert.ok("data" in readProductForm(form({ gallery: JSON.stringify(gallery) })));
  for (const invalid of [[...gallery, "/images/d.png"], [cloud, cloud], [cloud.replace("kpardo-cloud", "otro")]]) {
    const result = readProductForm(form({ gallery: JSON.stringify(invalid) }));
    assert.ok("fieldErrors" in result && result.fieldErrors.gallery?.length);
  }
});

test("asocia todos los errores a sus campos y conserva los valores de un envío inválido", () => {
  const result = readProductForm(
    form({ name: " ", price: "19.000", image: "" }),
  );
  assert.ok("fieldErrors" in result);
  assert.deepEqual(Object.keys(result.fieldErrors).sort(), [
    "image",
    "name",
    "price",
  ]);
  assert.equal(result.values.price, "19.000");
  assert.equal(result.values.description, " Lámpara de escritorio ");

  const discount = readProductForm(form({ discountPrice: "19000" }));
  assert.ok("fieldErrors" in discount);
  assert.deepEqual(discount.fieldErrors, {
    discountPrice: ["El precio de oferta debe ser menor que el precio normal."],
  });
});

test("rechaza descuentos inválidos, precios fuera de rango e imágenes no locales", () => {
  const invalidForms: Record<string, string>[] = [
    { discountPrice: "19000" },
    { discountPrice: "1.5" },
    { price: "2147483648" },
    { categoryId: "" },
    { image: "https://example.invalid/a.png" },
    { image: "/images/../a.png" },
  ];
  for (const fields of invalidForms) {
    assert.ok("fieldErrors" in readProductForm(form(fields)));
  }
  assert.equal(parseProductId("2147483648"), null);
  assert.equal(parseProductId(["7"]), null);
});

test("el stock admite enteros no negativos y rechaza unidades inválidas", () => {
  const valid = readProductForm(form({ stock: "15" }));
  assert.ok("data" in valid);
  assert.equal(valid.data.stock, 15);
  for (const stock of ["-1", "1.5", "2147483648", ""]) {
    const invalid = readProductForm(form({ stock }));
    assert.ok("fieldErrors" in invalid && invalid.fieldErrors.stock?.length);
  }
});
