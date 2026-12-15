import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import ProductGallery from "../ProductGallery";

afterEach(cleanup);

test("las flechas recorren la galería y las miniaturas reflejan la selección", () => {
  render(
    <ProductGallery
      name="Placa madre"
      images={["/images/a.png", "/images/b.png", "/images/c.png"]}
    />,
  );

  fireEvent.click(screen.getByRole("button", { name: "Imagen anterior" }));
  expect(screen.getByRole("img", { name: /imagen 3$/ })).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Ver imagen 3", pressed: true }),
  ).toBeTruthy();

  fireEvent.click(screen.getByRole("button", { name: "Imagen siguiente" }));
  expect(screen.getByRole("status").textContent).toBe("Imagen 1 de 3");
  fireEvent.click(screen.getByRole("button", { name: "Ver imagen 2" }));
  expect(screen.getByRole("img", { name: /imagen 2$/ })).toBeTruthy();
  expect(
    screen.getByRole("button", { name: "Ver imagen 2", pressed: true }),
  ).toBeTruthy();
});

test("no renderiza controles de navegación cuando solo hay una imagen", () => {
  render(<ProductGallery name="Placa madre" images={["/images/a.png"]} />);
  expect(screen.getByRole("img", { name: /imagen 1$/ })).toBeTruthy();
  expect(screen.queryByRole("button")).toBeNull();
});
