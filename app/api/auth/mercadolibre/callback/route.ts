import { NextRequest, NextResponse } from "next/server";
import { getServerSession, hasRole } from "@/src/lib/auth-server";
import { saveMercadoLibreConnection } from "@/src/features/mercadolibre/connection";
import {
  exchangeAuthorizationCode,
  getMercadoLibreConfigStatus,
  mercadoLibreStateCookie,
  mercadoLibreVerifierCookie,
  matchesOAuthState,
  MercadoLibreIntegrationError,
} from "@/src/features/mercadolibre/oauth";

const oauthCookiePath = "/api/auth/mercadolibre";

function clearOAuthCookies(response: NextResponse) {
  const cookieOptions = {
    httpOnly: true,
    maxAge: 0,
    path: oauthCookiePath,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
  };
  response.cookies.set(mercadoLibreStateCookie, "", cookieOptions);
  response.cookies.set(mercadoLibreVerifierCookie, "", cookieOptions);
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

function redirectToAdmin(request: NextRequest, status: string) {
  const destination = new URL(
    "/admin/dashboard/integraciones/mercadolibre",
    request.url,
  );
  destination.searchParams.set("status", status);
  return clearOAuthCookies(NextResponse.redirect(destination));
}

function redirectToLogin(request: NextRequest) {
  const destination = new URL("/auth/login", request.url);
  destination.searchParams.set(
    "callbackURL",
    "/admin/dashboard/integraciones/mercadolibre",
  );
  return clearOAuthCookies(NextResponse.redirect(destination));
}

export async function GET(request: NextRequest) {
  const session = await getServerSession();
  if (!session) return redirectToLogin(request);
  if (session.session.impersonatedBy || !hasRole(session.user.role, "admin"))
    return redirectToAdmin(request, "admin_required");

  const expectedState = request.cookies.get(mercadoLibreStateCookie)?.value;
  const receivedState = request.nextUrl.searchParams.get("state");
  const verifier = request.cookies.get(mercadoLibreVerifierCookie)?.value;
  if (
    !expectedState ||
    !receivedState ||
    !verifier ||
    !/^[A-Za-z0-9_-]{43}$/.test(verifier) ||
    !matchesOAuthState(expectedState, receivedState)
  )
    return redirectToAdmin(request, "invalid_state");

  if (request.nextUrl.searchParams.has("error"))
    return redirectToAdmin(request, "authorization_cancelled");

  const code = request.nextUrl.searchParams.get("code");
  if (!code || code.length > 2048)
    return redirectToAdmin(request, "authorization_failed");

  const configStatus = getMercadoLibreConfigStatus(
    process.env,
    request.nextUrl.origin,
  );
  if (!configStatus.ready)
    return redirectToAdmin(
      request,
      configStatus.invalidRedirectUri
        ? "invalid_redirect_uri"
        : "configuration_missing",
    );

  try {
    const tokens = await exchangeAuthorizationCode(
      configStatus.config,
      code,
      verifier,
    );
    await saveMercadoLibreConnection(tokens);
    return redirectToAdmin(request, "connected");
  } catch (error) {
    const details =
      error instanceof MercadoLibreIntegrationError
        ? { code: error.code, status: error.status }
        : { type: error instanceof Error ? error.name : "unknown" };
    console.error("Mercado Libre OAuth callback failed", details);
    return redirectToAdmin(
      request,
      error instanceof MercadoLibreIntegrationError &&
        error.code === "read_only_permission_required"
        ? "read_only_required"
        : "authorization_failed",
    );
  }
}
