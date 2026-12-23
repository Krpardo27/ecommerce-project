import { periods } from "./dashboard/period";
import { orderStatus } from "@/src/features/checkout/order-status";
import {
  inventoryStatusLabels,
  inventoryStatusValues,
} from "./inventory-stock";

type Params = Record<string, string | string[] | undefined>;
export type CatalogFilterField = {
  name: string;
  label: string;
  options: { value: string; label: string }[];
};
const option = <T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
) => allowed.find((item) => item === value);

export const offerFilter: CatalogFilterField = {
  name: "oferta",
  label: "Oferta",
  options: [
    { value: "si", label: "Con oferta" },
    { value: "no", label: "Sin oferta" },
  ],
};
export const inventoryStatusFilter: CatalogFilterField = {
  name: "disponibilidad",
  label: "Disponibilidad",
  options: inventoryStatusValues.map((value) => ({
    value,
    label: inventoryStatusLabels[value],
  })),
};
export const memberFilter: CatalogFilterField = {
  name: "productos",
  label: "Productos asociados",
  options: [
    { value: "con", label: "Con productos" },
    { value: "sin", label: "Sin productos" },
  ],
};
const statuses = ["pending", "paid", "cancelled"] as const;
export const orderFilters: CatalogFilterField[] = [
  {
    name: "estado",
    label: "Estado",
    options: statuses.map((value) => ({ value, label: orderStatus(value) })),
  },
  {
    name: "dias",
    label: "Período (UTC)",
    options: periods.map((days) => ({
      value: String(days),
      label: `Últimos ${days} días`,
    })),
  },
];

export function readProductFilters(params: Params, offersOnly: boolean) {
  return {
    categoria: readCategoryFilter(params),
    ...(!offersOnly ? { coleccion: readCatalogId(params.coleccion), publicacion: option(params.publicacion, ["activos", "inactivos"] as const) } : {}),
    oferta: offersOnly
      ? undefined
      : option(params.oferta, ["si", "no"] as const),
  };
}

export function readInventoryFilters(params: Params) {
  return {
    categoria: readCategoryFilter(params),
    disponibilidad: option(params.disponibilidad, inventoryStatusValues),
  };
}

function readCategoryFilter(params: Params) {
  return readCatalogId(params.categoria);
}

function readCatalogId(value: Params[string]) {
  const id =
    typeof value === "string" && /^[1-9]\d*$/.test(value)
      ? Number(value)
      : 0;
  return id > 0 && id <= 2147483647 ? String(id) : undefined;
}

export function readCollectionFilters(params: Params) {
  return { productos: option(params.productos, ["con", "sin"] as const) };
}

export function readOrderFilters(params: Params) {
  return {
    estado: option(params.estado, statuses),
    dias: periods.find((days) => String(days) === params.dias)?.toString(),
  };
}
