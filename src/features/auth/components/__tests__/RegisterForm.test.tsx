import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { signUp } from "../../services/auth-requests";
import RegisterForm from "../RegisterForm";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));
vi.mock("../../services/auth-requests", () => ({ signUp: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("describe la confirmación inválida y permite registrarse tras corregirla", async () => {
  vi.mocked(signUp).mockResolvedValue({
    success: "Solicitud de registro recibida.",
    error: "",
  });
  render(<RegisterForm />);

  const confirmation = screen.getByLabelText("Confirmar contraseña");
  fireEvent.change(screen.getByLabelText("Nombre completo"), {
    target: { value: "Ana Perez" },
  });
  fireEvent.change(screen.getByLabelText("Correo electrónico"), {
    target: { value: "ana@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Contraseña", { exact: true }), {
    target: { value: "Clave1234" },
  });
  fireEvent.change(confirmation, { target: { value: "OtraClave1234" } });
  fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));

  const error = await screen.findByText("Las contraseñas no coinciden");
  expect(confirmation.getAttribute("aria-describedby")).toBe(
    error.closest("p")?.id,
  );
  expect(signUp).not.toHaveBeenCalled();

  fireEvent.change(confirmation, { target: { value: "Clave1234" } });
  fireEvent.click(screen.getByRole("button", { name: "Crear cuenta" }));
  await waitFor(() =>
    expect(replace).toHaveBeenCalledExactlyOnceWith(
      "/auth/login?registro=pendiente",
    ),
  );
  expect(signUp).toHaveBeenCalledTimes(1);
});
