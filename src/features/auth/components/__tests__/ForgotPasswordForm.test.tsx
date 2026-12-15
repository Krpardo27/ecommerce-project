import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import ForgotPasswordForm from "../ForgotPasswordForm";
import { requestReset } from "../../services/auth-requests";

vi.mock("../../services/auth-requests", () => ({ requestReset: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("asocia el error de validación al campo y no solicita el envío", async () => {
  render(<ForgotPasswordForm />);
  fireEvent.click(screen.getByRole("button", { name: "Enviar instrucciones" }));

  const email = await screen.findByRole("textbox", {
    name: "Email:",
    description: /El email no es válido/,
  });

  expect(email.getAttribute("aria-invalid")).toBe("true");
  expect(requestReset).not.toHaveBeenCalled();
});

test.each([
  ["al aceptar la solicitud", { success: "Solicitud recibida", error: "" }],
  ["ante un fallo", { success: "", error: "No se pudo procesar la solicitud" }],
])(
  "bloquea envíos repetidos y vuelve a habilitar el botón %s",
  async (_, result) => {
    const pending =
      Promise.withResolvers<Awaited<ReturnType<typeof requestReset>>>();
    vi.mocked(requestReset).mockReturnValueOnce(pending.promise);
    render(<ForgotPasswordForm />);

    const address = "cliente@example.com";
    fireEvent.change(screen.getByRole("textbox", { name: "Email:" }), {
      target: { value: address },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Enviar instrucciones" }),
    );

    const submit = await screen.findByRole<HTMLInputElement>("button", {
      name: "Enviando…",
    });
    expect(submit.disabled).toBe(true);
    fireEvent.click(submit);

    pending.resolve(result);
    const ready = await screen.findByRole<HTMLInputElement>("button", {
      name: "Enviar instrucciones",
    });
    expect(ready.disabled).toBe(false);
    expect(requestReset).toHaveBeenCalledExactlyOnceWith({ email: address });
  },
);
