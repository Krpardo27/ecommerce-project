import type { AddressInput, SavedAddress } from "./schema";

type AddressIssue = { path: string; message: string };
type Change = { kind: "create"; address: AddressInput } |
{ kind: "edit"; id: string; address: AddressInput } |
{ kind: "default" | "delete"; id: string };

export class AddressRequestError extends Error {
  constructor(message: string, public status: number, public issues: AddressIssue[] = []) {
    super(message);
  }
}

async function request<T>(options: RequestInit): Promise<T> {
  const response = await fetch("/api/addresses", { cache: "no-store", ...options });
  if (!response.ok) {
    const body = response.headers.get("content-type")?.includes("application/json")
      ? await response.json() : null;
    throw new AddressRequestError(body?.error ?? "No se pudieron cargar o guardar las direcciones.", response.status, body?.issues);
  }
  return response.json();
}

export function loadAddresses(signal: AbortSignal) {
  return request<{ addresses: SavedAddress[] }>({ signal });
}

export function changeAddress(change: Change) {
  return request<{ address: SavedAddress }>({
    method: change.kind === "create" ? "POST" : change.kind === "delete" ? "DELETE" : "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(change),
  });
}

export function addressError(error: unknown) {
  return error instanceof AddressRequestError ? error.message : "No se pudo completar la solicitud. Inténtalo de nuevo.";
}
