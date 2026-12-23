import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { useLoginFlow } from "../../hooks/use-login-flow";
import LoginScreen from "../LoginScreen";

vi.mock("../../hooks/use-login-flow", () => ({
  accountPath: "/mi-cuenta",
  useLoginFlow: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

const screenContent = (
  <LoginScreen illustration={null} heading={<h1>Acceder</h1>} />
);

test("asocia los errores del login a sus campos y no envía datos inválidos", async () => {
  const login = vi.fn();
  vi.mocked(useLoginFlow).mockReturnValue({ phase: "idle", login });
  render(screenContent);
  fireEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));

  const email = await screen.findByRole("textbox", {
    name: "Email",
    description: /El email no es válido/,
  });
  const password = screen.getByLabelText("Contraseña", { selector: "input" });
  expect(email.getAttribute("aria-invalid")).toBe("true");
  expect(password.getAttribute("aria-invalid")).toBe("true");
  expect(password.getAttribute("aria-describedby")).toBe(
    screen.getByText("La contraseña no puede ir vacía").closest("p")?.id,
  );
  expect(login).not.toHaveBeenCalled();
});

test("muestra el progreso en el formulario y enfoca el enlace si la navegación demora", () => {
  const flow = vi.mocked(useLoginFlow);
  const login = vi.fn();
  flow.mockReturnValue({ phase: "idle", login });
  const { rerender } = render(screenContent);
  const status = screen.getByRole("status");

  flow.mockReturnValue({ phase: "signing-in", login });
  rerender(<LoginScreen illustration={null} heading={<h1>Acceder</h1>} />);
  expect(screen.getByRole("status")).toBe(status);
  expect(status.textContent).toBe("Comprobando tus datos.");
  expect(status.closest('[aria-busy="true"]')).toBeNull();
  const button = screen.getByRole<HTMLInputElement>("button", {
    name: "Iniciar sesión",
  });
  expect(status.closest("form")).toBe(button.form);
  expect(button.disabled).toBe(true);
  expect(
    screen.getByRole<HTMLInputElement>("textbox", { name: "Email" }).readOnly,
  ).toBe(true);
  expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);

  flow.mockReturnValue({ phase: "preparing", login });
  rerender(<LoginScreen illustration={null} heading={<h1>Acceder</h1>} />);
  expect(status.textContent).toBe("Abriendo tu cuenta.");

  flow.mockReturnValue({ phase: "navigation-timeout", login });
  rerender(<LoginScreen illustration={null} heading={<h1>Acceder</h1>} />);
  const link = screen.getByRole("link", { name: "Continuar a mi cuenta" });
  expect(document.activeElement).toBe(link);
  expect(link.getAttribute("href")).toBe("/mi-cuenta");
  expect(link.closest("form")).toBe(button.form);
  expect(login).not.toHaveBeenCalled();
});
