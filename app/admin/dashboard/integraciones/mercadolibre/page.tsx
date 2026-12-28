import Link from "next/link";
import { requireAdmin } from "@/src/lib/auth-server";
import { getMercadoLibreConnectionSummary } from "@/src/features/mercadolibre/connection";
import {
  getMercadoLibreConfigStatus,
  hasReadOnlyScope,
} from "@/src/features/mercadolibre/oauth";

export const metadata = { title: "Mercado Libre" };

const statusMessages: Record<string, string> = {
  connected:
    "Cuenta autorizada. La conexión quedó configurada en modo de solo lectura.",
  read_only_required:
    "Mercado Libre otorgó permiso de escritura y no se guardó el token. Configura la aplicación con permiso funcional «Solo lectura» y vuelve a autorizar.",
  authorization_cancelled: "La autorización fue cancelada.",
  authorization_failed:
    "No se pudo completar la autorización. Revisa las credenciales y la URI de retorno, e intenta nuevamente con la cuenta principal del vendedor.",
  invalid_state:
    "La solicitud de autorización venció o no pudo validarse. Inicia el proceso nuevamente.",
  invalid_redirect_uri:
    "La URI de retorno debe usar el mismo origen desde el que iniciaste la autorización y terminar en /api/auth/mercadolibre/callback, sin parámetros adicionales. Usa HTTPS fuera de desarrollo local.",
  configuration_missing:
    "Faltan variables privadas de Mercado Libre o BETTER_AUTH_SECRET en el servidor.",
  admin_required:
    "Se requiere una cuenta administradora para conectar Mercado Libre.",
};

export default async function MercadoLibreIntegrationPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string | string[] }>;
}) {
  await requireAdmin();
  const [{ status }, connection, config] = await Promise.all([
    searchParams,
    getMercadoLibreConnectionSummary(),
    Promise.resolve(getMercadoLibreConfigStatus()),
  ]);
  const statusKey = typeof status === "string" ? status : "";
  const message = statusMessages[statusKey];

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Mercado Libre</h1>
        <p className="text-sm leading-6 text-zinc-700">
          Autoriza la cuenta principal del vendedor para mostrar sus
          publicaciones activas en una página pública separada. La integración
          solo consulta productos; no publica ni modifica artículos, stock o
          pedidos.
        </p>
      </header>

      {message && (
        <p
          role="status"
          className="rounded-lg border border-zinc-200 bg-white p-4 text-sm leading-6"
        >
          {message}
        </p>
      )}

      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <h2 className="font-semibold">Estado de la conexión</h2>
        {connection ? (
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-zinc-600">Vendedor autorizado</dt>
              <dd className="font-medium">{connection.sellerId}</dd>
            </div>
            <div>
              <dt className="text-zinc-600">Permiso</dt>
              <dd className="font-medium">
                {hasReadOnlyScope(connection.scope)
                  ? "Solo lectura"
                  : "Revisar permisos"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-zinc-600">
                Última autorización o renovación
              </dt>
              <dd className="font-medium">
                {connection.updatedAt.toLocaleString("es-CL", {
                  dateStyle: "medium",
                  timeStyle: "short",
                  timeZone: "America/Santiago",
                })}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-2 text-sm text-zinc-700">
            No hay una cuenta conectada.
          </p>
        )}
      </div>

      {!config.ready && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          {config.invalidRedirectUri ? (
            <p>
              Revisa <code>MERCADOLIBRE_REDIRECT_URI</code>: debe coincidir con
              la URI registrada en Mercado Libre y apuntar al callback de esta
              aplicación.
            </p>
          ) : (
            <>
              <p>Configura estas variables en el entorno del servidor:</p>
              <ul className="mt-1 list-inside list-disc">
                {config.missing.map((name) => (
                  <li key={name}>
                    <code>{name}</code>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {config.ready ? (
        <Link
          href="/api/auth/mercadolibre"
          prefetch={false}
          className="inline-flex min-h-11 items-center rounded-lg bg-red-800 px-4 py-2 text-sm font-semibold text-white hover:bg-red-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-800"
        >
          {connection ? "Reautorizar cuenta" : "Autorizar cuenta de vendedor"}
        </Link>
      ) : (
        <Link
          href="https://developers.mercadolibre.cl/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-semibold text-red-800 underline"
        >
          Abrir Mercado Libre Developers
        </Link>
      )}

      <p className="text-xs leading-5 text-zinc-600">
        Configura en Mercado Libre el permiso funcional «Solo lectura». La
        conexión solicita <code>offline_access read</code> para renovar el token
        sin volver a pedir autorización. Los tokens se guardan cifrados en la
        base de datos.
      </p>
    </section>
  );
}
