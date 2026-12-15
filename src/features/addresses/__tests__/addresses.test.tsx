import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import AddressForm from "../components/AddressForm";
import { addressSchema } from "../schema";
import { mapboxSuggestions } from "../suggestions";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const data = {
  alias: "Casa",
  receiverName: "Ana",
  receiverLastName: "Pérez",
  phone: "912345678",
  street: "Avenida Prueba",
  number: "10",
  region: "RM",
  commune: "Ñuñoa",
  city: "Santiago",
};

test("valida la relación región-comuna, los campos opcionales y rechaza el propietario en la entrada", () => {
  expect(
    addressSchema.safeParse({ ...data, apartment: "", postalCode: "" }).success,
  ).toBe(true);
  expect(addressSchema.safeParse({ ...data, postalCode: "120" }).success).toBe(
    false,
  );
  expect(addressSchema.safeParse({ ...data, commune: "Arica" }).success).toBe(
    false,
  );
  expect(
    addressSchema.safeParse({ ...data, userId: "otra-cuenta" }).success,
  ).toBe(false);
});

test("solo acepta resultados chilenos y devuelve los códigos del catálogo de regiones", () => {
  const feature = {
    geometry: { type: "Point", coordinates: [-70.6, -33.4] },
    properties: {
      feature_type: "address",
      context: {
        address: { street_name: data.street, address_number: data.number },
        country: { country_code: "CL" },
        place: { name: "Santiago" },
        locality: { name: "Nunoa" },
        region: { name: "Santiago Metropolitan", region_code_full: "CL-RM" },
      },
    },
  };
  const matches = mapboxSuggestions({
    features: [
      feature,
      {
        ...feature,
        properties: {
          ...feature.properties,
          context: {
            ...feature.properties.context,
            country: { country_code: "AR" },
          },
        },
      },
    ],
  });
  expect(matches).toHaveLength(1);
  expect(matches[0].fields).toMatchObject({
    street: data.street,
    number: data.number,
    region: "RM",
    commune: "Ñuñoa",
    city: "Santiago",
    coordinates: { latitude: -33.4, longitude: -70.6 },
  });

  const [street] = mapboxSuggestions({
    features: [
      {
        ...feature,
        properties: {
          ...feature.properties,
          feature_type: "street",
          name: data.street,
        },
      },
    ],
  });
  expect(street.fields.number).toBeUndefined();
  expect(street.fields.coordinates).toBeUndefined();
});

test("aplica la sugerencia, permite corregir el número y guarda sin coordenadas obsoletas", async () => {
  const saved = vi.fn();
  const fetch = vi.fn<
    (path: string, options?: RequestInit) => Promise<Response>
  >(async (path) => {
    if (path.endsWith("/suggestions"))
      return Response.json({
        suggestions: [
          {
            label: "Avenida Prueba 10, Ñuñoa",
            fields: {
              street: data.street,
              number: data.number,
              region: data.region,
              commune: data.commune,
              city: data.city,
              coordinates: { latitude: -33.4, longitude: -70.6 },
            },
          },
        ],
      });
    return Response.json(
      { address: { ...data, number: "11", id: "guardada" } },
      { status: 201 },
    );
  });
  vi.stubGlobal("fetch", fetch);
  render(<AddressForm onSave={saved} onCancel={vi.fn()} />);

  fireEvent.change(screen.getByLabelText(/Buscar dirección en Chile/), {
    target: { value: "Avenida Prueba" },
  });
  fireEvent.click(
    await screen.findByRole("button", { name: "Avenida Prueba 10, Ñuñoa" }),
  );
  expect(screen.getByLabelText<HTMLSelectElement>("Región").value).toBe("RM");
  expect(screen.getByLabelText<HTMLSelectElement>("Comuna").value).toBe(
    "Ñuñoa",
  );
  for (const [label, value] of [
    ["Alias (Casa, Trabajo)", data.alias],
    ["Nombre del destinatario", data.receiverName],
    ["Apellido del destinatario", data.receiverLastName],
    ["Teléfono móvil", data.phone],
    ["Número de domicilio", "11"],
  ])
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar dirección" }));

  await waitFor(() => expect(saved).toHaveBeenCalledOnce());
  const [path, options] = fetch.mock.calls.at(-1) ?? [];
  expect(path).toBe("/api/addresses");
  const payload = JSON.parse(String(options?.body));
  expect(payload.address).toMatchObject({ ...data, number: "11" });
  expect(payload.address).not.toHaveProperty("coordinates");
});
