import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { ProfileNameForm, RevokeOtherSessions } from "../AccountControls";

const { updateUser, revokeOtherSessions, refresh, success } = vi.hoisted(
  () => ({
    updateUser: vi.fn(),
    revokeOtherSessions: vi.fn(),
    refresh: vi.fn(),
    success: vi.fn(),
  }),
);
vi.mock("@/src/lib/auth-client", () => ({
  authClient: { updateUser, revokeOtherSessions },
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));
vi.mock("sonner", () => ({ toast: { success } }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("asocia el error de formato al nombre y conserva lo escrito", async () => {
  render(<ProfileNameForm name="Ana Pérez" email="ana@example.com" />);
  const name = screen.getByRole<HTMLInputElement>("textbox", {
    name: "Nombre completo",
  });
  fireEvent.change(name, { target: { value: "Ana123" } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar nombre" }));

  await screen.findByRole("textbox", {
    name: "Nombre completo",
    description: /letras, espacios/,
  });
  expect(name.getAttribute("aria-invalid")).toBe("true");
  expect(name.value).toBe("Ana123");
  expect(updateUser).not.toHaveBeenCalled();

  fireEvent.change(name, { target: { value: "Ana Rojas" } });
  expect(name.getAttribute("aria-invalid")).toBe("false");
});

test("conserva el nombre si falla el guardado y permite reintentar", async () => {
  const response = Promise.withResolvers<{ error: { status: number } }>();
  updateUser
    .mockReturnValueOnce(response.promise)
    .mockResolvedValueOnce({ error: null });
  render(<ProfileNameForm name="Ana Pérez" email="ana@example.com" />);
  const name = screen.getByRole<HTMLInputElement>("textbox", {
    name: "Nombre completo",
  });
  fireEvent.change(name, { target: { value: "Ana Rojas" } });
  fireEvent.click(screen.getByRole("button", { name: "Guardar nombre" }));

  const pending = await screen.findByRole<HTMLButtonElement>("button", {
    name: "Guardando…",
  });
  expect(pending.disabled).toBe(true);
  await act(async () => {
    response.resolve({ error: { status: 503 } });
  });
  await screen.findByText("No se pudo guardar el nombre. Inténtalo de nuevo.");
  expect(name.value).toBe("Ana Rojas");
  expect(refresh).not.toHaveBeenCalled();

  fireEvent.click(screen.getByRole("button", { name: "Guardar nombre" }));
  await screen.findByText("Nombre actualizado.");
  expect(updateUser).toHaveBeenNthCalledWith(2, { name: "Ana Rojas" });
  expect(refresh).toHaveBeenCalledTimes(1);
});

test("confirma el cierre de sesiones antes de recargar la lista", async () => {
  revokeOtherSessions.mockResolvedValue({ error: null });
  render(<RevokeOtherSessions />);
  await act(async () => {
    fireEvent.click(
      screen.getByRole("button", { name: "Cerrar las demás sesiones" }),
    );
  });

  expect(success).toHaveBeenCalledExactlyOnceWith(
    "Se cerraron las demás sesiones.",
  );
  expect(success).toHaveBeenCalledBefore(refresh);
});
