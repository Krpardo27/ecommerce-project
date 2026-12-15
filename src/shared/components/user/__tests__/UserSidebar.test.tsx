import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import UserSidebar from "../UserSidebar";

vi.mock("next/navigation", () => ({
  usePathname: () => "/mi-cuenta/pedidos/comprobante",
}));

afterEach(cleanup);

test("muestra la sección de pedidos junto al menú y marca sus enlaces como activos", () => {
  render(<UserSidebar name="Ana Pérez" />);

  expect(
    screen.getByText("Pedidos y seguimiento", { selector: "p" }),
  ).toBeTruthy();
  const links = screen.getAllByText("Pedidos y seguimiento", { selector: "a" });
  expect(links).toHaveLength(2);
  for (const link of links)
    expect(link.getAttribute("aria-current")).toBe("location");
});
