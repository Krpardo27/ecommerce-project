import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { resetPassword } from "../../services/auth-requests";
import SetPasswordForm from "../SetPasswordForm";

const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace }),
  useSearchParams: () => new URLSearchParams({ token: "test-token" }),
}));
vi.mock("../../services/auth-requests", () => ({ resetPassword: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

test("describe el error de la contraseña nueva y no la guarda si no es válida", async () => {
  render(<SetPasswordForm />);
  fireEvent.click(
    screen.getByRole("button", { name: "Restablecer contraseña" }),
  );

  const error = await screen.findByText(
    "La contraseña debe tener al menos 8 caracteres",
  );
  const password = screen.getByLabelText("Nueva contraseña:", { exact: true });
  expect(password.getAttribute("aria-invalid")).toBe("true");
  expect(password.getAttribute("aria-describedby")).toBe(
    error.closest("p")?.id,
  );
  expect(resetPassword).not.toHaveBeenCalled();
});

test("bloquea envíos repetidos mientras restablece la contraseña y vuelve al login", async () => {
  const pending =
    Promise.withResolvers<Awaited<ReturnType<typeof resetPassword>>>();
  vi.mocked(resetPassword).mockReturnValueOnce(pending.promise);
  render(<SetPasswordForm />);
  const password = "NuevaClave1234";
  fireEvent.change(
    screen.getByLabelText("Nueva contraseña:", { exact: true }),
    { target: { value: password } },
  );
  fireEvent.change(screen.getByLabelText("Confirmar contraseña:"), {
    target: { value: password },
  });
  fireEvent.click(
    screen.getByRole("button", { name: "Restablecer contraseña" }),
  );

  const submit = await screen.findByRole<HTMLInputElement>("button", {
    name: "Restableciendo…",
  });
  expect(submit.disabled).toBe(true);
  fireEvent.click(submit);
  pending.resolve({ success: "Contraseña restablecida.", error: "" });

  await waitFor(() =>
    expect(replace).toHaveBeenCalledExactlyOnceWith("/auth/login"),
  );
  expect(resetPassword).toHaveBeenCalledExactlyOnceWith(
    { newPassword: password, confirmPassword: password },
    "test-token",
  );
});
