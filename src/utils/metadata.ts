import { storeName } from "@/src/shared/brand";

export function generatePageTitle(title: string) {
  return `${title} · ${process.env.APP_NAME || storeName}`;
}

export function siteOrigin(): URL | undefined {
  const value = process.env.NEXT_PUBLIC_SITE_URL || process.env.BETTER_AUTH_URL;
  if (!value) return undefined;
  const url = new URL(value);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password
  ) {
    throw new Error("Origen público no válido");
  }
  return new URL(url.origin);
}
