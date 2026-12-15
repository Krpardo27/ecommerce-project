import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import ProductDescriptionEditor from "../ProductDescriptionEditor";
import ProductDescription from "@/src/features/products/components/ProductDescription";
import ProductInformationSection from "@/src/features/products/components/ProductInformation";
import { readProductForm } from "../../product-form";

afterEach(cleanup);

test("un subtítulo del editor conserva su formato al guardar y mostrar la ficha", async () => {
  const { container } = render(
    <form>
      <input name="name" defaultValue="Placa madre" />
      <input name="price" defaultValue="3000" />
      <input name="image" defaultValue="/images/placa.png" />
      <input name="categoryId" defaultValue="1" />
      <input name="stock" defaultValue="0" />
      <ProductDescriptionEditor
        id="description"
        initialText="Conectividad"
        disabled={false}
        invalid={false}
      />
    </form>,
  );

  await screen.findByRole("textbox", { name: "Descripción larga" });
  fireEvent.click(screen.getByRole("button", { name: "Subtítulo" }));
  await waitFor(() =>
    expect(container.querySelector(".tiptap h3")?.textContent).toBe(
      "Conectividad",
    ),
  );
  const form = container.querySelector("form");
  if (!form) throw new Error("No se encontró el formulario de producto.");
  const result = readProductForm(new FormData(form));
  if (!("data" in result))
    throw new Error("La descripción del editor no es válida.");
  expect(result.data.description).toBe("Conectividad");
  cleanup();

  render(
    <ProductDescription
      text={result.data.description}
      document={result.data.descriptionDocument}
    />,
  );
  expect(
    screen.getByRole("heading", { name: "Conectividad", level: 3 }),
  ).toBeTruthy();
});

test("reutiliza Tiptap para un apartado y conserva el formato en la ficha", async () => {
  const { container } = render(
    <form>
      <input name="name" defaultValue="Placa madre" />
      <input name="price" defaultValue="3000" />
      <input name="image" defaultValue="/images/placa.png" />
      <input name="categoryId" defaultValue="1" />
      <input name="stock" defaultValue="0" />
      <input name="description" defaultValue="Una placa madre." />
      <ProductDescriptionEditor
        id="specs"
        initialText="Conectividad"
        disabled={false}
        invalid={false}
        informationField={{
          name: "specifications",
          label: "Especificaciones técnicas",
        }}
      />
    </form>,
  );

  await screen.findByRole("textbox", { name: "Especificaciones técnicas" });
  expect(screen.getByText("12 / 3000 caracteres")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Subtítulo" }));
  await waitFor(() =>
    expect(container.querySelector(".tiptap h3")?.textContent).toBe(
      "Conectividad",
    ),
  );
  expect(screen.getByText("12 / 3000 caracteres")).toBeTruthy();
  const form = container.querySelector("form");
  if (!form) throw new Error("No se encontró el formulario de producto.");
  const result = readProductForm(new FormData(form));
  if (!("data" in result))
    throw new Error("El apartado del editor no es válido.");
  expect(result.data.description).toBe("Una placa madre.");
  cleanup();

  render(<ProductInformationSection product={result.data} />);
  fireEvent.click(
    screen.getByRole("tab", { name: "Especificaciones técnicas" }),
  );
  expect(
    screen.getByRole("heading", { name: "Conectividad", level: 3 }),
  ).toBeTruthy();
});
