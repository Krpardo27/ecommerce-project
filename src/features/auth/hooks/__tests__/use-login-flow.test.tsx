import { act, cleanup, renderHook } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, expect, test, vi } from "vitest";
import { confirmLoginSession, signIn } from "../../services/auth-requests";
import { useLoginFlow } from "../use-login-flow";

vi.mock("../../services/auth-requests", () => ({
  signIn: vi.fn(),
  confirmLoginSession: vi.fn(),
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), info: vi.fn() } }));

const credentials = { email: "cliente@example.com", password: "Clave1234" };
const accepted = { success: "Sesión iniciada", error: "" };
const timeoutMessage = "La solicitud tardó demasiado. Vuelve a intentarlo.";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.resetAllMocks();
});

test("descarta credenciales aceptadas fuera de plazo aunque el temporizador no se haya ejecutado", async () => {
  const now = vi.spyOn(performance, "now").mockReturnValue(0);
  const response = Promise.withResolvers<Awaited<ReturnType<typeof signIn>>>();
  vi.mocked(signIn).mockReturnValue(response.promise);
  const { result } = renderHook(useLoginFlow);
  act(() => {
    void result.current.login(credentials);
  });

  now.mockReturnValue(30_000);
  await act(async () => {
    response.resolve(accepted);
  });

  expect(confirmLoginSession).not.toHaveBeenCalled();
  expect(result.current.phase).toBe("idle");
  expect(toast.error).toHaveBeenCalledExactlyOnceWith(timeoutMessage);
});

test("aplica el mismo plazo a la confirmación de sesión", async () => {
  const now = vi.spyOn(performance, "now").mockReturnValue(0);
  const session = Promise.withResolvers<boolean>();
  vi.mocked(signIn).mockResolvedValue(accepted);
  vi.mocked(confirmLoginSession).mockReturnValue(session.promise);
  const { result } = renderHook(useLoginFlow);
  await act(async () => {
    void result.current.login(credentials);
  });

  expect(result.current.phase).toBe("preparing");
  const signal = vi.mocked(signIn).mock.lastCall?.[1];
  expect(confirmLoginSession).toHaveBeenCalledExactlyOnceWith(
    credentials.email,
    signal,
  );

  now.mockReturnValue(30_001);
  await act(async () => {
    session.resolve(true);
  });

  expect(signal?.aborted).toBe(true);
  expect(result.current.phase).toBe("idle");
  expect(toast.error).toHaveBeenCalledExactlyOnceWith(timeoutMessage);
});

test("bloquea intentos simultáneos y una respuesta cancelada no interfiere con el reintento", async () => {
  vi.useFakeTimers();
  const first = Promise.withResolvers<Awaited<ReturnType<typeof signIn>>>();
  const retry = Promise.withResolvers<Awaited<ReturnType<typeof signIn>>>();
  vi.mocked(signIn)
    .mockReturnValueOnce(first.promise)
    .mockReturnValueOnce(retry.promise);
  const { result } = renderHook(useLoginFlow);

  act(() => {
    void result.current.login(credentials);
    void result.current.login(credentials);
  });
  expect(signIn).toHaveBeenCalledTimes(1);

  act(() => {
    vi.advanceTimersByTime(29_999);
  });
  expect(result.current.phase).toBe("signing-in");
  act(() => {
    vi.advanceTimersByTime(1);
  });
  expect(result.current.phase).toBe("idle");
  expect(vi.mocked(signIn).mock.lastCall?.[1]?.aborted).toBe(true);

  act(() => {
    void result.current.login(credentials);
  });
  await act(async () => {
    first.resolve(accepted);
  });
  expect(result.current.phase).toBe("signing-in");
  expect(confirmLoginSession).not.toHaveBeenCalled();

  await act(async () => {
    retry.resolve({ success: "", error: "Credenciales inválidas" });
  });
  expect(result.current.phase).toBe("idle");
  expect(signIn).toHaveBeenCalledTimes(2);
  expect(toast.error).toHaveBeenNthCalledWith(1, timeoutMessage);
  expect(toast.error).toHaveBeenNthCalledWith(2, "Credenciales inválidas");
});

test("cancela la solicitud y no emite notificaciones al desmontarse", async () => {
  vi.useFakeTimers();
  const response = Promise.withResolvers<Awaited<ReturnType<typeof signIn>>>();
  vi.mocked(signIn).mockReturnValue(response.promise);
  const { result, unmount } = renderHook(useLoginFlow);
  act(() => {
    void result.current.login(credentials);
  });

  unmount();
  expect(vi.mocked(signIn).mock.lastCall?.[1]?.aborted).toBe(true);
  vi.advanceTimersByTime(30_000);
  await act(async () => {
    response.resolve(accepted);
  });

  expect(confirmLoginSession).not.toHaveBeenCalled();
  expect(toast.error).not.toHaveBeenCalled();
});
