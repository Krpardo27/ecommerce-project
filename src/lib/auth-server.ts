import { cache } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

type UserRole = string | string[] | null | undefined;
type AuthenticatedSession = NonNullable<
  Awaited<ReturnType<typeof getServerSession>>
>;

export function hasRole(role: UserRole, expectedRole: string) {
  if (!role) return false;

  const roles = Array.isArray(role)
    ? role
    : role
        .split(",")
        .map((r) => r.trim())
        .filter(Boolean);

  return roles.includes(expectedRole);
}

export const getServerSession = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });

  return session?.user.emailVerified && !session.user.banned ? session : null;
});

function isAdminSession(session: AuthenticatedSession) {
  return !session.session.impersonatedBy && hasRole(session.user.role, "admin");
}

export function accountHome(session: AuthenticatedSession) {
  return isAdminSession(session) ? "/admin/dashboard" : "/mi-cuenta/mis-datos";
}

export function authenticatedHome(session: AuthenticatedSession) {
  return isAdminSession(session) ? "/admin/dashboard" : "/";
}

export async function requireAuth() {
  const session = await getServerSession();

  return {
    session,
    isAuth: session ? true : false,
  };
}

export async function requireAdmin() {
  const session = await requireDashboardSession();

  if (session.session.impersonatedBy || !hasRole(session.user.role, "admin"))
    redirect("/mi-cuenta/mis-datos");
  return session;
}

export async function requireDashboardSession() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/auth/login");
  }
  return session;
}
