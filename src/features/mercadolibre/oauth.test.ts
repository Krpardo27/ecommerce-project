import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  buildAuthorizationUrl,
  createCodeChallenge,
  createCodeVerifier,
  decryptToken,
  encryptToken,
  getMercadoLibreConfigStatus,
  hasReadOnlyScope,
  matchesOAuthState,
} from "./oauth";

const config = {
  appId: "123456",
  clientSecret: "test-secret",
  redirectUri:
    "https://ecommerce-project-wheat-seven.vercel.app/api/auth/mercadolibre/callback",
};

test("OAuth solicita PKCE, refresh y permiso de lectura solamente", () => {
  const url = buildAuthorizationUrl(config, "state-value", "challenge-value");
  assert.equal(url.origin, "https://auth.mercadolibre.cl");
  assert.equal(url.searchParams.get("response_type"), "code");
  assert.equal(url.searchParams.get("client_id"), config.appId);
  assert.equal(url.searchParams.get("redirect_uri"), config.redirectUri);
  assert.equal(url.searchParams.get("state"), "state-value");
  assert.equal(url.searchParams.get("code_challenge"), "challenge-value");
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("scope"), "offline_access read");
});

test("genera un verificador PKCE válido y su challenge SHA-256", () => {
  const verifier = createCodeVerifier();
  assert.match(verifier, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(
    createCodeChallenge(verifier),
    createHash("sha256").update(verifier).digest("base64url"),
  );
});

test("solo acepta scopes de lectura con refresh y compara state exactamente", () => {
  assert.equal(hasReadOnlyScope("offline_access read"), true);
  assert.equal(hasReadOnlyScope("offline_access read write"), false);
  assert.equal(hasReadOnlyScope("read"), false);
  assert.equal(matchesOAuthState("same-state", "same-state"), true);
  assert.equal(matchesOAuthState("same-state", "other-state"), false);
});

test("valida las variables privadas y exige el callback exacto", () => {
  const environment = {
    MERCADOLIBRE_APP_ID: "",
    MERCADOLIBRE_CLIENT_ID: "test-app-id",
    MERCADOLIBRE_CLIENT_SECRET: "test-client-secret",
    MERCADOLIBRE_REDIRECT_URI: config.redirectUri,
    BETTER_AUTH_SECRET: "test-encryption-secret",
    NODE_ENV: "test",
  };
  const status = getMercadoLibreConfigStatus(environment);
  assert.equal(status.ready, true);
  if (status.ready) assert.equal(status.config.appId, "test-app-id");
  assert.equal(
    getMercadoLibreConfigStatus(environment, new URL(config.redirectUri).origin)
      .ready,
    true,
  );
  assert.deepEqual(
    getMercadoLibreConfigStatus(environment, "http://localhost:3000"),
    { ready: false, missing: [], invalidRedirectUri: true },
  );

  const invalid = getMercadoLibreConfigStatus({
    ...environment,
    MERCADOLIBRE_REDIRECT_URI: `${config.redirectUri}?state=bad`,
  });
  assert.deepEqual(
    invalid.ready
      ? { ready: true }
      : { ready: false, invalidRedirectUri: invalid.invalidRedirectUri },
    { ready: false, invalidRedirectUri: true },
  );

  const insecureProduction = getMercadoLibreConfigStatus({
    ...environment,
    MERCADOLIBRE_REDIRECT_URI:
      "http://localhost:3000/api/auth/mercadolibre/callback",
    NODE_ENV: "production",
  });
  assert.equal(
    insecureProduction.ready ? false : insecureProduction.invalidRedirectUri,
    true,
  );
});

test("cifra tokens de forma autenticada y permite descifrarlos", () => {
  const previousSecret = process.env.BETTER_AUTH_SECRET;
  process.env.BETTER_AUTH_SECRET = "test-encryption-secret";
  try {
    const value = "refresh-token-example";
    const encrypted = encryptToken(value);
    assert.notEqual(encrypted, value);
    assert.notEqual(encryptToken(value), encrypted);
    assert.equal(decryptToken(encrypted), value);

    const parts = encrypted.split(".");
    parts[2] = "AAAAAAAAAAAAAAAAAAAAAA";
    assert.throws(() => decryptToken(parts.join(".")));
  } finally {
    if (previousSecret === undefined) delete process.env.BETTER_AUTH_SECRET;
    else process.env.BETTER_AUTH_SECRET = previousSecret;
  }
});
