import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { POST } from "@/app/api/admin/product-images/route";
import {
  productImageFolder,
  isProductImage,
} from "@/src/features/products/product-images";

const { getServerSession } = vi.hoisted(() => ({ getServerSession: vi.fn() }));
vi.mock("@/src/lib/auth-server", () => ({
  getServerSession,
  hasRole: (role: string, expected: string) => role === expected,
}));

const origin = "http://localhost:3000";
const folder = "ecommerce-products/placa-madre";
const id = "5a31ff85-0c65-4fb3-ae69-9ed46d187196";
const timestamp = () => Math.floor(Date.now() / 1000);
const params = () => ({
  timestamp: timestamp(),
  source: "uw",
  asset_folder: folder,
  public_id: `${folder}/${id}`,
});

beforeEach(() => {
  vi.stubEnv("BETTER_AUTH_URL", origin);
  vi.stubEnv("CLOUDINARY_CLOUD_NAME", "kpardo-cloud");
  vi.stubEnv("CLOUDINARY_API_KEY", "test-key");
  vi.stubEnv("CLOUDINARY_API_SECRET", "test-secret");
  vi.stubEnv("CLOUDINARY_SIGNED_UPLOAD_PRESET", "");
  vi.stubEnv("CLOUDINARY_FOLDER_MODE", "dynamic");
});
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllEnvs();
});

function request(data: object = params(), from = origin, slug = "placa-madre") {
  return new Request(
    `${origin}/api/admin/product-images?${new URLSearchParams({ product: slug })}`,
    {
      method: "POST",
      headers: { origin: from, "Content-Type": "application/json" },
      body: JSON.stringify({ paramsToSign: data }),
    },
  );
}

test("no firma para invitados, clientes, administradores impersonados ni orígenes externos", async () => {
  getServerSession
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({ user: { role: "user" }, session: {} })
    .mockResolvedValueOnce({
      user: { role: "admin" },
      session: { impersonatedBy: "otro" },
    })
    .mockResolvedValueOnce({ user: { role: "admin" }, session: {} });
  expect((await POST(request())).status).toBe(401);
  expect((await POST(request())).status).toBe(403);
  expect((await POST(request())).status).toBe(403);
  expect((await POST(request(params(), "https://otro.example"))).status).toBe(
    403,
  );
});

test.each(["dynamic", "fixed"])(
  "firma el destino correcto para el modo %s sin devolver credenciales",
  async (mode) => {
    getServerSession.mockResolvedValue({
      user: { role: "admin" },
      session: {},
    });
    vi.stubEnv("CLOUDINARY_FOLDER_MODE", mode);
    const result = await POST(
      request(
        mode === "fixed"
          ? { timestamp: timestamp(), public_id: id, folder }
          : params(),
      ),
    );
    expect(result.status).toBe(200);
    expect(await result.json()).toEqual({
      signature: expect.stringMatching(/^[a-f0-9]{40,64}$/),
    });
    const url = `https://res.cloudinary.com/kpardo-cloud/image/upload/v1/${folder}/${id}.png`;
    expect(productImageFolder(url)).toBe("placa-madre");
    expect(isProductImage(url.replace("placa-madre/", ""))).toBe(true);
  },
);

test("rechaza parámetros no permitidos, horarios vencidos y cambios de carpeta", async () => {
  getServerSession.mockResolvedValue({ user: { role: "admin" }, session: {} });
  for (const invalid of [
    { ...params(), overwrite: true },
    { ...params(), timestamp: timestamp() - 301 },
    { ...params(), asset_folder: "ecommerce-products/otra" },
    { ...params(), upload_preset: "ajeno" },
  ])
    expect((await POST(request(invalid))).status).toBe(400);
  expect((await POST(request(params(), origin, "../otra"))).status).toBe(400);
});
