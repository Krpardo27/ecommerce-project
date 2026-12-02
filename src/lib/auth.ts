import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { after } from "next/server";
import { isIP } from "node:net";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";
import { AuthEmailService } from "../emails/services/AuthEmailService";

import { profileName } from "../features/auth/schemas/profile-name";

const authBaseURL =
  process.env.BETTER_AUTH_URL?.trim() ||
  process.env.NEXT_PUBLIC_SITE_URL?.trim();

if (process.env.NODE_ENV === "production" && !authBaseURL) {
  throw new Error("BETTER_AUTH_URL debe estar configurada en producción.");
}

function configuredOrigin(value: string) {
  try {
    const url = new URL(value);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password
    ) {
      throw new Error();
    }
    return url.origin;
  } catch {
    throw new Error(
      "Las URL de autenticación deben ser orígenes HTTP(S) válidos.",
    );
  }
}

const trustedOrigins = [
  process.env.BETTER_AUTH_URL?.trim(),
  process.env.NEXT_PUBLIC_SITE_URL?.trim(),
]
  .filter((origin): origin is string => Boolean(origin))
  .map(configuredOrigin);

const limitedFlows = new Set([
  "/sign-up/email",
  "/sign-in/email",
  "/request-password-reset",
  "/reset-password",
  "/send-verification-email",
  "/change-password",
]);

export const auth = betterAuth({
  ...(authBaseURL ? { baseURL: authBaseURL } : {}),
  ...(trustedOrigins.length
    ? { trustedOrigins: [...new Set(trustedOrigins)] }
    : {}),
  logger: { disabled: process.env.NODE_ENV === "test", level: "warn" },
  advanced: { ipAddress: { ipAddressHeaders: ["x-real-ip"] } },
  session: { cookieCache: { enabled: false } },
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
      "/sign-up/email": { window: 60, max: 3 },
      "/request-password-reset": { window: 60, max: 3 },
      "/send-verification-email": { window: 60, max: 3 },
      "/reset-password": { window: 60, max: 5 },
      "/change-password": { window: 60, max: 5 },
    },
  },
  disabledPaths: ["/list-sessions"],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      // El proxy de producción debe sobrescribir esta cabecera y ser el único acceso al origen.
      if (
        process.env.NODE_ENV === "production" &&
        limitedFlows.has(ctx.path) &&
        !isIP(ctx.headers?.get("x-real-ip") ?? "")
      ) {
        throw new APIError("SERVICE_UNAVAILABLE", {
          message: "Servicio no disponible.",
        });
      }
      // No se expone la API administrativa genérica; la promoción tiene su propio control.
      if (ctx.path.startsWith("/admin/")) throw new APIError("FORBIDDEN");
      if (ctx.path === "/change-password") {
        return {
          context: { body: { ...ctx.body, revokeOtherSessions: true } },
        };
      }
      if (ctx.path === "/update-user" || ctx.path === "/sign-up/email") {
        const parsed = profileName.safeParse(ctx.body?.name);
        const allowed =
          ctx.path === "/update-user"
            ? ["name"]
            : ["name", "email", "password", "callbackURL", "rememberMe"];
        if (
          !parsed.success ||
          Object.keys(ctx.body).some((key) => !allowed.includes(key))
        ) {
          throw new APIError("BAD_REQUEST", { message: "Datos no válidos." });
        }
        return { context: { body: { ...ctx.body, name: parsed.data } } };
      }
    }),
  },
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    revokeSessionsOnPasswordReset: true,
    customSyntheticUser: ({ coreFields, additionalFields, id }) => ({
      ...coreFields,
      ...additionalFields,
      role: "user",
      banned: false,
      banReason: null,
      banExpires: null,
      id,
    }),
    sendResetPassword: async ({ user, url }) => {
      const { name, email } = user;
      after(() =>
        AuthEmailService.sendPasswordResetToken({
          email,
          name,
          url,
        }),
      );
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: false,
    sendVerificationEmail: async ({ user, url }) => {
      const { name, email } = user;
      const link = new URL(url);
      link.searchParams.set("callbackURL", "/auth/login?verified=1");
      after(() =>
        AuthEmailService.sendVerificationEmail({ name, email, url: link.href }),
      );
    },
  },
  plugins: [
    admin({
      defaultRole: "user",
    }),
    nextCookies(),
  ],
});
