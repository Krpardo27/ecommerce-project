import assert from "node:assert/strict";
import test from "node:test";
import { catalogCsv } from "./catalog-csv";
import { readOrderFilters, readProductFilters } from "./catalog-table-filters";
import { catalogPageIndex, catalogTableHref, productSortColumns, readCatalogTableQuery } from "./catalog-table-query";

test("conserva búsqueda, filtros y orden al paginar, limitando el tamaño y el índice", () => {
  const params = { q: " taza ", categoria: "6", oferta: "si", orden: "price", dir: "desc", porPagina: "10", pagina: "99" };
  const query = readCatalogTableQuery(params, productSortColumns);
  const filters = readProductFilters(params, false);
  const last = catalogPageIndex(query.requestedPageIndex, 22, query.pageSize);
  assert.deepEqual(catalogTableHref("/productos", { ...query, filters }, last).query, {
    q: "taza", categoria: "6", oferta: "si", orden: "price", dir: "desc", porPagina: "10", pagina: "3",
  });
  assert.equal(readCatalogTableQuery({ porPagina: "9999" }, productSortColumns).pageSize, 20);
  assert.deepEqual(readProductFilters({ categoria: "2147483648", oferta: "no" }, true), { categoria: undefined, oferta: undefined });
  assert.deepEqual(readOrderFilters({ estado: ["pending", "paid"], dias: "7" }), { estado: undefined, dias: "7" });
});

test("la exportación conserva caracteres CSV y neutraliza texto que una planilla podría evaluar", () => {
  const csv = catalogCsv(["Nombre", "Total"], [["Taza, \"roja\"\nMate", 1500], ["  =1+1", -10], ["\t@formula", 0]]);
  assert.equal(csv, '\uFEFF"Nombre","Total"\r\n"Taza, ""roja""\nMate","1500"\r\n"\'  =1+1","-10"\r\n"\'\t@formula","0"\r\n');
});
