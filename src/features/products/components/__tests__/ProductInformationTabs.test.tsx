import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import ProductInformationSection from "../ProductInformation";
import { encodeProductInformation } from "../../product-information";

afterEach(cleanup);

test("muestra una sola pestaña a la vez y omite los apartados vacíos", () => {
  render(
    <ProductInformationSection
      product={{
        description: "Descripción anterior",
        descriptionDocument: null,
        specifications: "Socket AM5",
        features: null,
        compatibility: "AMD Ryzen",
        boxContents: " ",
        warranty: null,
      }}
    />,
  );

  const description = screen.getByRole("tab", {
    name: "Descripción detallada",
    selected: true,
  });
  expect(
    within(screen.getByRole("tabpanel")).getByText("Descripción anterior"),
  ).toBeTruthy();
  expect(
    screen.queryByRole("tab", { name: "Contenido de la caja" }),
  ).toBeNull();
  expect(
    screen.queryByRole("tab", { name: "Garantía y condiciones" }),
  ).toBeNull();

  const specifications = screen.getByRole("tab", {
    name: "Especificaciones técnicas",
  });
  fireEvent.click(specifications);
  expect(
    within(screen.getByRole("tabpanel")).getByText("Socket AM5"),
  ).toBeTruthy();
  expect(description.tabIndex).toBe(-1);

  fireEvent.keyDown(specifications, { key: "End" });
  const compatibility = screen.getByRole("tab", {
    name: "Compatibilidad",
    selected: true,
  });
  expect(document.activeElement).toBe(compatibility);
  fireEvent.keyDown(compatibility, { key: "ArrowRight" });
  expect(document.activeElement).toBe(description);
  expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
});

test("renderiza como lista un documento guardado con salto de línea CRLF", () => {
  const document = JSON.stringify({
    type: "doc",
    content: [
      {
        type: "bulletList",
        content: [
          {
            type: "listItem",
            content: [
              {
                type: "paragraph",
                content: [{ type: "text", text: "1x Placa madre" }],
              },
            ],
          },
        ],
      },
    ],
  });
  const contents = encodeProductInformation(document).replace("\n", "\r\n");
  render(
    <ProductInformationSection
      product={{
        description: "Descripción",
        descriptionDocument: null,
        specifications: null,
        features: null,
        compatibility: null,
        boxContents: contents,
        warranty: null,
      }}
    />,
  );

  fireEvent.click(screen.getByRole("tab", { name: "Contenido de la caja" }));
  expect(
    within(screen.getByRole("tabpanel")).getByRole("listitem").textContent,
  ).toBe("1x Placa madre");
  expect(screen.queryByText(/tiptap:v1/)).toBeNull();
});
