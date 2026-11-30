import assert from "node:assert/strict";
import test from "node:test";
import { parseProductId, productSlug, readProductForm } from "./product-form";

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
      description: "Lámpara de escritorio",
      price: 19000,
      discountPrice: null,
      image: "/images/home/lampara.webp",
      categoryId: 7,
      stock: 0,
    },
  });
  if ("data" in result)
    assert.equal(productSlug(result.data.name), "lampara-nuble");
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
