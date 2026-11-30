import assert from "node:assert/strict";
import test from "node:test";
import {
  catalogFilterChange,
  catalogHref,
  descendants,
  filters,
  MAX_PAGE,
} from "./catalog-filters";

test("ignora claves desconocidas y admite los campos vacíos de un formulario GET", () => {
  const f = filters({
    q: "   ",
    min: "",
    max: "",
    categoria: "",
    extra: ["x", "y"],
  });
  assert.deepEqual(f, {
    q: "",
    categoria: "",
    oferta: false,
    min: undefined,
    max: undefined,
    orden: "nombre",
    pagina: 1,
    issues: {},
  });
});

test("informa duplicados de todas las claves conocidas, incluso con valores iguales", () => {
  const keys = ["q", "categoria", "oferta", "min", "max", "orden", "pagina"];
  const f = filters(Object.fromEntries(keys.map((k) => [k, ["1", "1"]])));
  assert.deepEqual(Object.keys(f.issues).sort(), keys.sort());
});

test("normaliza espacios y limita la longitud sin truncar la búsqueda", () => {
  assert.equal(filters({ q: "  Café\t  molido " }).q, "Café molido");
  for (const q of ["a".repeat(100), Array(9).fill("té").join(" ")])
    assert.deepEqual(filters({ q }).issues, {});
  for (const q of ["a".repeat(101), "a\0b"]) assert.ok(filters({ q }).issues.q);
});

test("valida CLP completos, límites inclusivos y rango invertido", () => {
  const f = filters({ min: "000", max: "2147483647" });
  assert.deepEqual([f.min, f.max, f.issues], [0, 2147483647, {}]);
  for (const value of ["-1", "+1", "1.5", "1e3", "9x", "2147483648"]) {
    assert.deepEqual(
      Object.keys(filters({ min: value, max: value }).issues).sort(),
      ["max", "min"],
    );
  }
  assert.ok(filters({ min: "1", max: "0" }).issues.max);
  assert.deepEqual(filters({ min: "0", max: "0" }).issues, {});
});

test("rechaza páginas parciales, slugs inválidos y opciones desconocidas", () => {
  for (const pagina of ["0", "1.2", "2abc", "-2", "1e2", "10001"])
    assert.ok(filters({ pagina }).issues.pagina);
  for (const categoria of ["a--b", "café", "a/b", "-a", "a-", "a".repeat(101)])
    assert.ok(filters({ categoria }).issues.categoria);
  assert.deepEqual(
    filters({
      categoria: "tv-4k",
      oferta: "1",
      orden: "menor",
      pagina: String(MAX_PAGE),
    }).issues,
    {},
  );
  assert.ok(filters({ oferta: "on" }).issues.oferta);
  assert.ok(filters({ orden: "precio" }).issues.orden);
});

test("construye enlaces canónicos y conserva filtros al cambiar de página", () => {
  const f = filters({
    q: "café & té+%",
    categoria: "hogar",
    oferta: "1",
    min: "0",
    max: "800",
    orden: "mayor",
    pagina: "2",
  });
  const url = new URL(catalogHref("/productos", f), "https://example.test");
  assert.deepEqual(filters(Object.fromEntries(url.searchParams)), f);
  assert.equal(url.pathname, "/productos");
  const category = new URL(catalogHref("/categoria/hogar", f, 1), url);
  url.searchParams.delete("categoria");
  url.searchParams.delete("pagina");
  assert.equal(category.search, url.search);
  assert.equal(category.pathname, "/categoria/hogar");
  assert.equal(
    catalogHref("/productos", filters({ orden: "nombre", pagina: "1" })),
    "/productos",
  );
});

test("aplica un borrador válido en la primera página de la categoría y omite valores vacíos", () => {
  const current = filters({ pagina: "3", min: "100" });
  const draft = {
    q: "  café  molido ",
    min: "",
    max: "25000",
    orden: "nombre",
  };
  assert.deepEqual(
    catalogFilterChange("/categoria/accesorios", draft, current),
    {
      issues: {},
      href: "/categoria/accesorios?q=caf%C3%A9+molido&max=25000",
    },
  );
});

test("no navega por un rango inválido y permite aplicar ofertas sin perder el rango vigente", () => {
  const applied = filters({ min: "0", max: "500" });
  const draft = { min: "1000", max: "100", oferta: "1" };
  const change = catalogFilterChange("/productos", draft, applied);
  assert.equal(change.href, null);
  assert.ok(change.issues.max);
  const offer = catalogFilterChange("/productos", draft, applied, true);
  assert.equal(offer.href, "/productos?oferta=1&min=0&max=500");
  assert.ok(offer.issues.max);
});

test("recorre solo la rama solicitada, sin repetir nodos ante ciclos o aristas duplicadas", () => {
  const tree = [
    { id: 1, parentId: 3 },
    { id: 2, parentId: 1 },
    { id: 2, parentId: 1 },
    { id: 3, parentId: 2 },
    { id: 4, parentId: 1 },
    { id: 5, parentId: 5 },
    { id: 6, parentId: null },
  ];
  assert.deepEqual(descendants(1, tree), [1, 2, 4, 3]);
  assert.deepEqual(descendants(5, tree), [5]);
  assert.deepEqual(descendants(6, tree), [6]);
});
