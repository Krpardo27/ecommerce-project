import { afterEach, expect, test, vi } from "vitest";
import { POST } from "@/app/api/addresses/suggestions/route";

const { session } = vi.hoisted(() => ({ session: vi.fn() }));
vi.mock("@/src/lib/auth-server", () => ({ getServerSession: session }));

afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

function request() {
  return new Request("http://localhost/api/addresses/suggestions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: "Avenida de prueba 10" }),
  });
}

test("pide resultados permanentes de Chile y no expone el token si Mapbox falla", async () => {
  session.mockResolvedValue({ user: { id: "test" } });
  vi.stubEnv("MAPBOX_ACCESS_TOKEN", "mapbox-test-token");
  const fetch = vi.fn<(url: URL) => Promise<Response>>(async () =>
    Response.json({ message: "mapbox-test-token" }, { status: 429 }),
  );
  vi.stubGlobal("fetch", fetch);

  const response = await POST(request());
  expect(response.status).toBe(503);
  expect(await response.text()).not.toContain("mapbox-test-token");
  const url = fetch.mock.calls[0]?.[0];
  expect(url?.origin).toBe("https://api.mapbox.com");
  expect(url?.searchParams.get("country")).toBe("cl");
  expect(url?.searchParams.get("permanent")).toBe("true");
  expect(url?.searchParams.get("autocomplete")).toBe("true");
});

test("sin token de servidor, ofrece la entrada manual y no contacta a Mapbox", async () => {
  session.mockResolvedValue({ user: { id: "test" } });
  vi.stubEnv("MAPBOX_ACCESS_TOKEN", "");
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const response = await POST(request());
  expect(response.status).toBe(503);
  expect(await response.text()).toMatch(/manual/);
  expect(fetch).not.toHaveBeenCalled();
});
