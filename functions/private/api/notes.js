// Private notes API uwu
//
// Lives at /private/api/notes so the Cloudflare Access application can
// cover it (destination path "private/*" on both hostnames) AND this
// Function independently validates the Access JWT on every request.
// That second check matters: Pages also serves per-deployment
// *.pages.dev hostnames that Access does not cover, so trusting the
// Cf-Access-Authenticated-User-Email header alone would be spoofable
// there. Here the RS256 signature, issuer, audience, expiry, and an
// email allowlist are all verified before KV is ever touched.
//
// Required dashboard config (never hardcode these in the repo):
//   PRIVATE_NOTES            KV namespace binding
//   CF_ACCESS_AUD            Access application AUD tag
//   CF_ACCESS_ALLOWED_EMAIL  allowed email(s), comma-separated
// Optional:
//   CF_ACCESS_TEAM_DOMAIN    defaults to the team domain below
//
// Fail closed: missing config, missing/invalid token, or a KV error
// returns an error JSON and never any note content. Zero dependencies:
// JWT verification is WebCrypto + the Access JWKS endpoint.

const DEFAULT_TEAM_DOMAIN = "https://micahgen2.cloudflareaccess.com";
const KV_KEY = "notes:v1";
const MAX_BODY_BYTES = 100 * 1024; // 100 KB, plenty for notes
const JWKS_CACHE_MS = 60 * 60 * 1000; // keys rotate ~every 6 weeks
const CLOCK_SKEW_SECONDS = 60;

// Module-level JWKS cache, keyed by certs URL. A kid miss forces one
// refetch so key rotation never locks Micah out.
const jwksCache = new Map();

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status: status || 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-content-type-options": "nosniff",
      "referrer-policy": "no-referrer",
    },
  });
}

function fail(status, error) {
  return json({ ok: false, error }, status);
}

function base64UrlToBytes(segment) {
  let b64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  while (b64.length % 4) b64 += "=";
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function decodeJsonSegment(segment) {
  const text = new TextDecoder().decode(base64UrlToBytes(segment));
  return JSON.parse(text);
}

function getToken(request) {
  const header = request.headers.get("cf-access-jwt-assertion");
  if (header) return header.trim();
  const cookie = request.headers.get("cookie") || "";
  for (const part of cookie.split(";")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === "CF_Authorization") {
      return decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return null;
}

async function fetchJwks(certsUrl) {
  const res = await fetch(certsUrl, {
    headers: { accept: "application/json" },
  });
  if (!res.ok) throw new Error("jwks fetch failed");
  const data = await res.json();
  if (!data || !Array.isArray(data.keys) || !data.keys.length) {
    throw new Error("jwks empty");
  }
  const entry = { keys: data.keys, fetchedAt: Date.now() };
  jwksCache.set(certsUrl, entry);
  return entry;
}

async function findKey(certsUrl, kid) {
  let entry = jwksCache.get(certsUrl);
  if (!entry || Date.now() - entry.fetchedAt > JWKS_CACHE_MS) {
    entry = await fetchJwks(certsUrl);
  }
  let jwk = entry.keys.find((k) => k && k.kid === kid);
  if (!jwk) {
    // Unknown kid: keys may have rotated since we cached. Refetch once.
    entry = await fetchJwks(certsUrl);
    jwk = entry.keys.find((k) => k && k.kid === kid);
  }
  return jwk || null;
}

// Returns { email } on success, or { status, error } on failure.
async function verifyAccessJwt(request, env) {
  const aud = (env.CF_ACCESS_AUD || "").trim();
  const allowed = (env.CF_ACCESS_ALLOWED_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  const teamDomain = (env.CF_ACCESS_TEAM_DOMAIN || DEFAULT_TEAM_DOMAIN)
    .trim()
    .replace(/\/+$/, "");

  if (!aud || !allowed.length) {
    return { status: 503, error: "not_configured" };
  }
  let teamUrl;
  try {
    teamUrl = new URL(teamDomain);
  } catch (e) {
    return { status: 503, error: "not_configured" };
  }
  if (
    teamUrl.protocol !== "https:" ||
    !teamUrl.hostname.endsWith(".cloudflareaccess.com") ||
    teamUrl.pathname !== "/"
  ) {
    return { status: 503, error: "not_configured" };
  }
  const issuer = teamUrl.origin;

  const token = getToken(request);
  if (!token) return { status: 401, error: "unauthorized" };

  const parts = token.split(".");
  if (parts.length !== 3) return { status: 401, error: "unauthorized" };

  let header, payload;
  try {
    header = decodeJsonSegment(parts[0]);
    payload = decodeJsonSegment(parts[1]);
  } catch (e) {
    return { status: 401, error: "unauthorized" };
  }
  if (!header || header.alg !== "RS256" || typeof header.kid !== "string") {
    return { status: 401, error: "unauthorized" };
  }
  if (!payload || typeof payload !== "object") {
    return { status: 401, error: "unauthorized" };
  }

  // Signature first: claims mean nothing until this passes.
  let verified = false;
  try {
    const jwk = await findKey(issuer + "/cdn-cgi/access/certs", header.kid);
    if (!jwk || jwk.kty !== "RSA" || !jwk.n || !jwk.e) {
      return { status: 401, error: "unauthorized" };
    }
    if (jwk.alg && jwk.alg !== "RS256") {
      return { status: 401, error: "unauthorized" };
    }
    if (jwk.use && jwk.use !== "sig") {
      return { status: 401, error: "unauthorized" };
    }
    const key = await crypto.subtle.importKey(
      "jwk",
      { kty: "RSA", n: jwk.n, e: jwk.e, alg: "RS256", ext: true },
      { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
      false,
      ["verify"]
    );
    verified = await crypto.subtle.verify(
      "RSASSA-PKCS1-v1_5",
      key,
      base64UrlToBytes(parts[2]),
      new TextEncoder().encode(parts[0] + "." + parts[1])
    );
  } catch (e) {
    return { status: 401, error: "unauthorized" };
  }
  if (!verified) return { status: 401, error: "unauthorized" };

  const now = Math.floor(Date.now() / 1000);
  if (payload.iss !== issuer) return { status: 401, error: "unauthorized" };
  const audiences = Array.isArray(payload.aud)
    ? payload.aud
    : [payload.aud];
  if (!audiences.includes(aud)) {
    return { status: 401, error: "unauthorized" };
  }
  if (typeof payload.exp !== "number" || payload.exp < now - CLOCK_SKEW_SECONDS) {
    return { status: 401, error: "unauthorized" };
  }
  if (typeof payload.nbf === "number" && payload.nbf > now + CLOCK_SKEW_SECONDS) {
    return { status: 401, error: "unauthorized" };
  }

  const email =
    typeof payload.email === "string" ? payload.email.trim().toLowerCase() : "";
  if (!email || !allowed.includes(email)) {
    return { status: 403, error: "forbidden" };
  }
  return { email };
}

export async function onRequest(context) {
  const { request, env } = context;

  if (request.method !== "GET" && request.method !== "PUT") {
    const res = fail(405, "method_not_allowed");
    res.headers.set("allow", "GET, PUT");
    return res;
  }

  const auth = await verifyAccessJwt(request, env);
  if (!auth.email) return fail(auth.status, auth.error);

  const kv = env.PRIVATE_NOTES;
  if (!kv || typeof kv.get !== "function" || typeof kv.put !== "function") {
    return fail(503, "not_configured");
  }

  if (request.method === "GET") {
    let stored;
    try {
      stored = await kv.get(KV_KEY);
    } catch (e) {
      return fail(503, "storage_unavailable");
    }
    if (!stored) return json({ ok: true, notes: "", updatedAt: null });
    try {
      const parsed = JSON.parse(stored);
      return json({
        ok: true,
        notes: typeof parsed.notes === "string" ? parsed.notes : "",
        updatedAt:
          typeof parsed.updatedAt === "string" ? parsed.updatedAt : null,
      });
    } catch (e) {
      // Corrupt value: report empty rather than echoing raw KV content.
      return fail(503, "storage_unavailable");
    }
  }

  // PUT: same-origin + JSON only, as CSRF belt-and-suspenders on top
  // of the Access cookie/header auth.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return fail(403, "forbidden");
  }
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return fail(403, "forbidden");
  }
  const contentType = request.headers.get("content-type") || "";
  if (!contentType.toLowerCase().startsWith("application/json")) {
    return fail(400, "bad_request");
  }
  const declared = Number(request.headers.get("content-length") || 0);
  if (declared > MAX_BODY_BYTES) return fail(413, "too_large");

  let raw;
  try {
    raw = await request.text();
  } catch (e) {
    return fail(400, "bad_request");
  }
  if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
    return fail(413, "too_large");
  }
  let body;
  try {
    body = JSON.parse(raw);
  } catch (e) {
    return fail(400, "bad_request");
  }
  if (!body || typeof body.notes !== "string") {
    return fail(400, "bad_request");
  }

  const updatedAt = new Date().toISOString();
  try {
    await kv.put(KV_KEY, JSON.stringify({ notes: body.notes, updatedAt }));
  } catch (e) {
    return fail(503, "storage_unavailable");
  }
  return json({ ok: true, notes: body.notes, updatedAt });
}
