import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { z } from "zod";

const authorizationEndpoint = "https://auth.mercadolibre.cl/authorization";
const tokenEndpoint = "https://api.mercadolibre.com/oauth/token";
const tokenEncryptionContext = "ecommerce-project:mercadolibre-token:v1";
export const mercadoLibreStateCookie = "ml_oauth_state";
export const mercadoLibreVerifierCookie = "ml_oauth_verifier";

export type MercadoLibreConfig = {
  appId: string;
  clientSecret: string;
  redirectUri: string;
};

type MercadoLibreEnvironment = {
  MERCADOLIBRE_APP_ID?: string;
  MERCADOLIBRE_CLIENT_ID?: string;
  MERCADOLIBRE_CLIENT_SECRET?: string;
  MERCADOLIBRE_REDIRECT_URI?: string;
  BETTER_AUTH_SECRET?: string;
  NODE_ENV?: string;
};

export type MercadoLibreConfigStatus =
  | { ready: true; config: MercadoLibreConfig }
  | {
      ready: false;
      missing: string[];
      invalidRedirectUri: boolean;
    };

export type MercadoLibreTokens = {
  accessToken: string;
  refreshToken: string;
  sellerId: string;
  expiresAt: Date;
  scope: string;
};

export class MercadoLibreIntegrationError extends Error {
  constructor(
    readonly code: string,
    readonly status?: number,
    readonly providerCode?: string,
  ) {
    super(`Mercado Libre integration error: ${code}`);
    this.name = "MercadoLibreIntegrationError";
  }
}

function isValidRedirectUri(
  value: string,
  production: boolean,
  requestOrigin?: string,
) {
  try {
    const url = new URL(value);
    const localHttp =
      !production &&
      url.protocol === "http:" &&
      ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    return (
      (url.protocol === "https:" || localHttp) &&
      (!requestOrigin || url.origin === requestOrigin) &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      url.pathname === "/api/auth/mercadolibre/callback"
    );
  } catch {
    return false;
  }
}

export function getMercadoLibreConfigStatus(
  environment: MercadoLibreEnvironment = process.env,
  requestOrigin?: string,
): MercadoLibreConfigStatus {
  const appId =
    environment.MERCADOLIBRE_APP_ID?.trim() ||
    environment.MERCADOLIBRE_CLIENT_ID?.trim();
  const clientSecret = environment.MERCADOLIBRE_CLIENT_SECRET?.trim();
  const redirectUri = environment.MERCADOLIBRE_REDIRECT_URI?.trim();
  const missing = [
    !appId && "MERCADOLIBRE_CLIENT_ID",
    !clientSecret && "MERCADOLIBRE_CLIENT_SECRET",
    !redirectUri && "MERCADOLIBRE_REDIRECT_URI",
    !environment.BETTER_AUTH_SECRET?.trim() && "BETTER_AUTH_SECRET",
  ].filter((name): name is string => Boolean(name));

  if (missing.length || !appId || !clientSecret || !redirectUri)
    return { ready: false, missing, invalidRedirectUri: false };
  if (
    !isValidRedirectUri(redirectUri, environment.NODE_ENV === "production", requestOrigin)
  )
    return { ready: false, missing: [], invalidRedirectUri: true };

  return {
    ready: true,
    config: { appId, clientSecret, redirectUri },
  };
}

export function createCodeVerifier() {
  return randomBytes(32).toString("base64url");
}

export function createCodeChallenge(verifier: string) {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function matchesOAuthState(expected: string, received: string) {
  const expectedBytes = Buffer.from(expected);
  const receivedBytes = Buffer.from(received);
  return (
    expectedBytes.length === receivedBytes.length &&
    timingSafeEqual(expectedBytes, receivedBytes)
  );
}

export function buildAuthorizationUrl(
  config: MercadoLibreConfig,
  state: string,
  codeChallenge: string,
) {
  const url = new URL(authorizationEndpoint);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", config.appId);
  url.searchParams.set("redirect_uri", config.redirectUri);
  url.searchParams.set("state", state);
  url.searchParams.set("code_challenge", codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  url.searchParams.set("scope", "offline_access read");
  return url;
}

export function hasReadOnlyScope(scope: string) {
  const scopes = new Set(scope.trim().split(/\s+/).filter(Boolean));
  return (
    scopes.has("offline_access") && scopes.has("read") && !scopes.has("write")
  );
}

const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
  expires_in: z.number().int().positive(),
  user_id: z.union([
    z.string().regex(/^\d+$/),
    z.number().int().positive().safe(),
  ]),
  scope: z.string().min(1),
});

async function providerErrorCode(response: Response) {
  try {
    const body: unknown = await response.json();
    if (
      typeof body === "object" &&
      body !== null &&
      "error" in body &&
      typeof body.error === "string"
    )
      return body.error;
  } catch {
    return undefined;
  }
  return undefined;
}

async function requestTokens(
  form: URLSearchParams,
): Promise<MercadoLibreTokens> {
  let response: Response;
  try {
    response = await fetch(tokenEndpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: form,
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
  } catch {
    throw new MercadoLibreIntegrationError("token_transport");
  }

  if (!response.ok)
    throw new MercadoLibreIntegrationError(
      "token_request",
      response.status,
      await providerErrorCode(response),
    );

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new MercadoLibreIntegrationError("invalid_token_response");
  }

  const token = tokenResponseSchema.safeParse(payload);
  if (!token.success)
    throw new MercadoLibreIntegrationError("invalid_token_response");
  if (!hasReadOnlyScope(token.data.scope))
    throw new MercadoLibreIntegrationError("read_only_permission_required");

  return {
    accessToken: token.data.access_token,
    refreshToken: token.data.refresh_token,
    sellerId: String(token.data.user_id),
    expiresAt: new Date(Date.now() + token.data.expires_in * 1000),
    scope: token.data.scope,
  };
}

export function exchangeAuthorizationCode(
  config: MercadoLibreConfig,
  code: string,
  codeVerifier: string,
) {
  return requestTokens(
    new URLSearchParams({
      grant_type: "authorization_code",
      client_id: config.appId,
      client_secret: config.clientSecret,
      code,
      redirect_uri: config.redirectUri,
      code_verifier: codeVerifier,
    }),
  );
}

export function refreshAccessToken(
  config: MercadoLibreConfig,
  refreshToken: string,
) {
  return requestTokens(
    new URLSearchParams({
      grant_type: "refresh_token",
      client_id: config.appId,
      client_secret: config.clientSecret,
      refresh_token: refreshToken,
    }),
  );
}

function tokenEncryptionKey() {
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  if (!secret)
    throw new MercadoLibreIntegrationError("token_encryption_key_missing");
  return createHash("sha256")
    .update(tokenEncryptionContext)
    .update("\0")
    .update(secret)
    .digest();
}

export function encryptToken(token: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", tokenEncryptionKey(), iv);
  const ciphertext = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);
  return [
    "v1",
    iv.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
    ciphertext.toString("base64url"),
  ].join(".");
}

export function decryptToken(value: string) {
  const [version, ivValue, tagValue, ciphertextValue, extra] = value.split(".");
  if (
    version !== "v1" ||
    !ivValue ||
    !tagValue ||
    !ciphertextValue ||
    extra !== undefined
  )
    throw new MercadoLibreIntegrationError("invalid_encrypted_token");

  const key = tokenEncryptionKey();
  try {
    const decipher = createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivValue, "base64url"),
    );
    decipher.setAuthTag(Buffer.from(tagValue, "base64url"));
    return Buffer.concat([
      decipher.update(Buffer.from(ciphertextValue, "base64url")),
      decipher.final(),
    ]).toString("utf8");
  } catch {
    throw new MercadoLibreIntegrationError("token_decryption_failed");
  }
}
