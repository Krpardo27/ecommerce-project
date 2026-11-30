<<<<<<< HEAD
=======
import { cache } from "react";
>>>>>>> origin/23-nov
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

type UserRole = string | string[] | null | undefined;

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

<<<<<<< HEAD
export async function getServerSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return session;
=======
export const getServerSession = cache(async () => {
  const session = await auth.api.getSession({
    headers: await headers(),
    query: { disableCookieCache: true },
  });

  return session?.user.emailVerified && !session.user.banned ? session : null;
});

export function accountHome(session: NonNullable<Awaited<ReturnType<typeof getServerSession>>>) {
  return !session.session.impersonatedBy && hasRole(session.user.role, "admin")
    ? "/admin/dashboard" : "/mi-cuenta/mis-datos";
>>>>>>> origin/23-nov
}

export async function requireAuth() {
  const session = await getServerSession();

  return {
    session,
    isAuth: session ? true : false,
  };
}

export async function requireAdmin() {
<<<<<<< HEAD
  const { session } = await requireAuth();

  if (!session?.user) {
    redirect("/auth/login");
  }

  const role = (session.user as { role?: UserRole }).role;

  if (!hasRole(role, "admin")) {
    redirect("/admin");
  }

=======
  const session = await requireDashboardSession();

  if (session.session.impersonatedBy || !hasRole(session.user.role, "admin")) redirect("/mi-cuenta/mis-datos");
  return session;
}

export async function requireDashboardSession() {
  const session = await getServerSession();
  if (!session?.user) {
    redirect("/auth/login");
  }
>>>>>>> origin/23-nov
  return session;
}

