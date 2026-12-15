import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import CustomersPage from "@/app/admin/dashboard/customers/page";

const { requireAdmin, transaction, count, findMany } = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  transaction: vi.fn(),
  count: vi.fn(),
  findMany: vi.fn(),
}));
vi.mock("@/src/lib/auth-server", () => ({ requireAdmin }));
vi.mock("@/src/lib/prisma", () => ({ prisma: { $transaction: transaction } }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("no consulta las cuentas si la guarda rechaza el acceso", async () => {
  requireAdmin.mockRejectedValue(new Error("sin permiso"));
  await expect(
    CustomersPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({}),
    }),
  ).rejects.toThrow("sin permiso");
  expect(transaction).not.toHaveBeenCalled();
});

test("lista una cuenta sin verificar, filtra por nombre o correo y pagina en la base", async () => {
  transaction.mockImplementation((run) => run({ user: { count, findMany } }));
  count.mockResolvedValue(21);
  findMany.mockResolvedValue([
    {
      id: "cliente",
      name: "Cliente de prueba",
      email: "cliente@example.invalid",
      emailVerified: false,
      createdAt: new Date("2026-12-15T12:00:00Z"),
    },
  ]);
  render(
    await CustomersPage({
      params: Promise.resolve({}),
      searchParams: Promise.resolve({ pagina: "2", q: "cliente" }),
    }),
  );

  expect(screen.getByText("Correo pendiente de verificar")).toBeTruthy();
  expect(screen.getByText("cliente@example.invalid")).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Anterior" }).getAttribute("href"),
  ).toContain("q=cliente");
  const term = { contains: "cliente", mode: "insensitive" };
  expect(findMany).toHaveBeenCalledWith(
    expect.objectContaining({
      skip: 20,
      take: 20,
      where: {
        AND: [
          { OR: [{ role: "user" }, { role: null }] },
          { OR: [{ name: term }, { email: term }] },
        ],
      },
    }),
  );
});
