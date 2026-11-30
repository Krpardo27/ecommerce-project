export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function authLink(value: string): string {
  try {
    const base = new URL(process.env.BETTER_AUTH_URL ?? "");
    const link = new URL(value);
    const local =
      process.env.NODE_ENV !== "production" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(link.hostname);
    if (
      link.origin === base.origin &&
      !link.username &&
      !link.password &&
      (link.protocol === "https:" || (local && link.protocol === "http:"))
    )
      return link.href;
  } catch {
    /* No incluir la URL ni sus parámetros en errores. */
  }
  throw new Error("Enlace de autenticación no válido.");
}
