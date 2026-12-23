import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import OrderPage from "@/app/mi-cuenta/pedidos/page";
import ReceiptPage from "@/app/mi-cuenta/pedidos/comprobante/page";
import { formatPriceCLP } from "@/src/utils/formatPrice";

const { orderOwner, findMany, findFirst } = vi.hoisted(() => ({
  orderOwner: vi.fn(),
  findMany: vi.fn(),
  findFirst: vi.fn(),
}));
vi.mock("@/src/features/checkout/order-owner", () => ({ orderOwner }));
vi.mock("@/src/lib/prisma", () => ({
  prisma: { order: { findMany, findFirst } },
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const id = `c${"a".repeat(24)}`;
const createdAt = new Date("2026-12-15T20:00:00Z");

test("el historial muestra estado, total y enlace de cada pedido", async () => {
  orderOwner.mockResolvedValue({ userId: "cliente", guestHash: null });
  findMany.mockResolvedValue([{ id, total: 9900, status: "paid", createdAt }]);
  render(
    await OrderPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    }),
  );
  const row = screen.getByRole("listitem");
  expect(within(row).getByText("Pagado")).toBeTruthy();
  expect(within(row).getByText(formatPriceCLP(9900))).toBeTruthy();
  expect(
    within(row)
      .getByRole("link", { name: `Ver comprobante del pedido ${id}` })
      .getAttribute("href"),
  ).toBe(`/mi-cuenta/pedidos/comprobante?id=${id}`);
});

test("el comprobante conserva el alcance del invitado y muestra el precio de oferta registrado", async () => {
  const owner = { userId: null, guestHash: "invitado" };
  orderOwner.mockResolvedValue(owner);
  findFirst.mockResolvedValue({
    id,
    status: "pending",
    total: 15000,
    createdAt,
    items: [
      {
        id: "linea",
        name: "Teclado",
        image: "/images/teclado.png",
        quantity: 2,
        price: 10000,
        discountPrice: 7500,
      },
    ],
  });
  render(
    await ReceiptPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({ id }),
    }),
  );
  expect(findFirst).toHaveBeenCalledWith(
    expect.objectContaining({ where: { id, ...owner } }),
  );
  expect(screen.getByText(`2 × ${formatPriceCLP(7500)}`)).toBeTruthy();
  expect(
    screen.getByText(
      "El pedido está registrado, pero el pago aún no está confirmado.",
    ),
  ).toBeTruthy();
  expect(
    screen
      .getByRole("link", { name: "Volver a mis pedidos" })
      .getAttribute("href"),
  ).toBe("/mi-cuenta/pedidos");
});
