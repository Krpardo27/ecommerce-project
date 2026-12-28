import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession, hasRole } from "@/src/lib/auth-server";
import {
  buildAuthorizationUrl,
  createCodeChallenge,
  createCodeVerifier,
  getMercadoLibreConfigStatus,
  mercadoLibreStateCookie,
  mercadoLibreVerifierCookie,
} from "@/src/features/mercadolibre/oauth";

const oauthCookiePath = "/api/auth/mercadolibre";

export async function GET(request: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    const login = new URL("/auth/login", request.url);
    login.searchParams.set(
      "callbackURL",
      "/admin/dashboard/integraciones/mercadolibre",
    );
    return NextResponse.redirect(login);
  }
  if (session.session.impersonatedBy || !hasRole(session.user.role, "admin"))
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });

  const configStatus = getMercadoLibreConfigStatus(
    process.env,
    request.nextUrl.origin,
  );
  if (!configStatus.ready) {
    const destination = new URL(
      "/admin/dashboard/integraciones/mercadolibre",
      request.url,
    );
    destination.searchParams.set(
      "status",
      configStatus.invalidRedirectUri
        ? "invalid_redirect_uri"
        : "configuration_missing",
    );
    return NextResponse.redirect(destination);
  }

  const state = randomBytes(32).toString("base64url");
  const verifier = createCodeVerifier();
  const response = NextResponse.redirect(
    buildAuthorizationUrl(
      configStatus.config,
      state,
      createCodeChallenge(verifier),
    ),
  );
  const cookieOptions = {
    httpOnly: true,
    maxAge: 600,
    path: oauthCookiePath,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
  response.cookies.set(mercadoLibreStateCookie, state, cookieOptions);
  response.cookies.set(mercadoLibreVerifierCookie, verifier, cookieOptions);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
