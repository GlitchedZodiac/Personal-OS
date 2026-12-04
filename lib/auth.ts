import crypto from "crypto";
import type { NextRequest, NextResponse } from "next/server";
import { appSecretProblem, MIN_SECRET_LENGTH } from "@/lib/security";

const AUTH_COOKIE_NAME = "auth";
const AUTH_TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

// The PIN-door limiter lives in lib/rate-limit.ts (its counters in Postgres);
// this file keeps the pure pieces it needs: the client bucket and the
// known-device marker.

function base64UrlEncode(value: string) {
  return Buffer.from(value, "utf8").toString("base64url");
}

function base64UrlDecode(value: string) {
  return Buffer.from(value, "base64url").toString("utf8");
}

function signToken(payload: string, secret: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("base64url");
}

export function cleanPin(value: string | undefined) {
  if (!value) return "";
  return value.replace(/\r\n/g, "").replace(/\n/g, "").replace(/\r/g, "").trim();
}

/** The bootstrap seed from the environment (see lib/pin-auth.ts). */
export function getConfiguredPin() {
  return cleanPin(process.env.APP_PIN);
}

const isProduction = () => process.env.NODE_ENV === "production";

/** Why AUTH_COOKIE_SECRET is unusable, or null when it is fine. */
export function cookieSecretProblem(): string | null {
  const configured = process.env.AUTH_COOKIE_SECRET?.trim() ?? "";
  if (configured.length >= MIN_SECRET_LENGTH) return null;
  return configured ? `shorter than ${MIN_SECRET_LENGTH} characters` : "not set";
}

export interface SecretProblem {
  variable: "AUTH_COOKIE_SECRET" | "APP_AUTH_SECRET";
  reason: string;
}

/**
 * In production: every signing secret that is missing or too short. Empty
 * outside production, where the legacy derivations still apply with a
 * warning. Routes turn a non-empty list into a loud 503; the build-time
 * preflight (scripts/security-preflight.mjs) is the first line of defence.
 */
export function authSecretProblems(): SecretProblem[] {
  if (!isProduction()) return [];
  const out: SecretProblem[] = [];
  const cookie = cookieSecretProblem();
  if (cookie) out.push({ variable: "AUTH_COOKIE_SECRET", reason: cookie });
  const app = appSecretProblem();
  if (app) out.push({ variable: "APP_AUTH_SECRET", reason: app });
  return out;
}

let loggedMissingCookieSecret = false;
let warnedCookieFallback = false;

// SEC-001 (2026-10): before, the base secret fell back to the PIN when
// AUTH_COOKIE_SECRET was unset, so a 4–8 digit PIN was the whole cookie
// secret and a forged cookie could be tried against any /api route with no
// limiter in the way. Production now refuses to sign or verify without a real
// secret (loudly); development keeps the old fallback with one warning. The
// derivation for a CONFIGURED secret is unchanged, so existing cookies signed
// under a real secret stay valid.
function getCookieSecret() {
  const configured = process.env.AUTH_COOKIE_SECRET ?? "";
  if (configured.trim().length >= MIN_SECRET_LENGTH) {
    return crypto.createHash("sha256").update(`${configured}:personal-os:auth-cookie`).digest("hex");
  }
  if (isProduction()) {
    if (!loggedMissingCookieSecret) {
      loggedMissingCookieSecret = true;
      console.error(
        `[auth] AUTH_COOKIE_SECRET is ${cookieSecretProblem()} — refusing to sign or verify login cookies. Set it in Vercel → Environment Variables (openssl rand -hex 32) and redeploy.`
      );
    }
    return "";
  }
  const baseSecret = configured || getConfiguredPin();
  if (!baseSecret) return "";
  if (!warnedCookieFallback) {
    warnedCookieFallback = true;
    console.warn(
      "[auth] AUTH_COOKIE_SECRET is not set (or is under 32 chars): login cookies are signed with a development fallback. Production refuses."
    );
  }
  return crypto.createHash("sha256").update(`${baseSecret}:personal-os:auth-cookie`).digest("hex");
}

// ── Who the cookie belongs to (multi-user phase 2b, 2026-12) ───────────────
// The cookie now names a person: `uid` (users.id), `r` (role) and `v` (the
// user's sessionVersion when it was signed). A cookie signed before accounts
// existed carries none of these and is read as the owner, so nobody is
// signed out by the change. This file stays free of the database (proxy.ts
// imports it): the proxy trusts the signature and the role; revocation by
// sessionVersion and disabledAt is checked in lib/accounts.ts sessionUser().

export type AuthRole = "owner" | "member";

export interface AuthIdentity {
  /** users.id; null on a cookie signed before accounts existed (the owner). */
  uid: string | null;
  role: AuthRole;
  /** users.sessionVersion when the cookie was signed. */
  v: number;
}

export function createAuthToken(identity?: { uid: string; role: AuthRole; v: number }) {
  const secret = getCookieSecret();
  if (!secret) return "";

  const now = Math.floor(Date.now() / 1000);
  const payload: Record<string, unknown> = {
    sub: "personal-os",
    iat: now,
    exp: now + AUTH_TOKEN_MAX_AGE_SECONDS,
  };
  if (identity) {
    payload.uid = identity.uid;
    payload.r = identity.role;
    payload.v = identity.v;
  }
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signToken(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

/** The identity in a valid, unexpired sign-in cookie; null otherwise. */
export function readAuthToken(token: string | undefined): AuthIdentity | null {
  if (!token) return null;

  const secret = getCookieSecret();
  if (!secret) return null;

  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) return null;

  const expectedSignature = signToken(encodedPayload, secret);
  if (
    Buffer.byteLength(signature) !== Buffer.byteLength(expectedSignature) ||
    !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(base64UrlDecode(encodedPayload)) as {
      sub?: string;
      exp?: number;
      uid?: unknown;
      r?: unknown;
      v?: unknown;
    };
    if (payload.sub !== "personal-os") return null;
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    if (payload.uid === undefined) return { uid: null, role: "owner", v: 0 };
    if (typeof payload.uid !== "string" || !payload.uid) return null;
    if (payload.r !== "owner" && payload.r !== "member") return null;
    return { uid: payload.uid, role: payload.r, v: typeof payload.v === "number" ? payload.v : 0 };
  } catch {
    return null;
  }
}

export function verifyAuthToken(token: string | undefined) {
  return readAuthToken(token) !== null;
}

export function setAuthCookie(response: NextResponse, identity?: { uid: string; role: AuthRole; v: number }) {
  const token = createAuthToken(identity);
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: AUTH_TOKEN_MAX_AGE_SECONDS,
    path: "/",
  });
}

export function clearAuthCookie(response: NextResponse) {
  response.cookies.delete(AUTH_COOKIE_NAME);
}

// ── Known-device marker (PLAN D2b; review, 2026-10-20) ─────────────────────
// Set on every successful PIN sign-in, signed with the cookie secret, and
// distinct from the session cookie by its `sub`. It grants nothing on its
// own: it only lets this browser present the correct PIN while a door-wide
// wrong-PIN lock is on. It carries a random nonce (a wrong guess during a
// lock burns THAT marker, wherever it is used from) and a generation number
// (Settings → "Forget all known devices" bumps it, voiding every marker
// without rotating AUTH_COOKIE_SECRET). 90 days, renewed on each sign-in.
const KNOWN_DEVICE_COOKIE = "pitaya_known_device";
const KNOWN_DEVICE_MAX_AGE_SECONDS = 90 * 24 * 60 * 60;
const KNOWN_DEVICE_SUB = "pitaya-known-device";

export interface KnownDeviceMarker {
  nonce: string;
  generation: number;
}

export function createKnownDeviceToken(generation = 0) {
  const secret = getCookieSecret();
  if (!secret) return "";
  const now = Math.floor(Date.now() / 1000);
  const payload = base64UrlEncode(
    JSON.stringify({ sub: KNOWN_DEVICE_SUB, iat: now, exp: now + KNOWN_DEVICE_MAX_AGE_SECONDS, n: crypto.randomBytes(12).toString("hex"), g: generation })
  );
  return `${payload}.${signToken(payload, secret)}`;
}

/** The marker's nonce and generation if its signature, subject and expiry hold; else null. */
export function readKnownDeviceToken(token: string | undefined): KnownDeviceMarker | null {
  if (!token) return null;
  const secret = getCookieSecret();
  if (!secret) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const expected = signToken(payload, secret);
  if (
    Buffer.byteLength(signature) !== Buffer.byteLength(expected) ||
    !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
  ) {
    return null;
  }
  try {
    const body = JSON.parse(base64UrlDecode(payload)) as { sub?: string; exp?: number; n?: unknown; g?: unknown };
    if (body.sub !== KNOWN_DEVICE_SUB || typeof body.exp !== "number" || body.exp <= Math.floor(Date.now() / 1000)) return null;
    if (typeof body.n !== "string" || !/^[0-9a-f]{8,64}$/.test(body.n)) return null;
    return { nonce: body.n, generation: typeof body.g === "number" ? body.g : 0 };
  } catch {
    return null;
  }
}

export function verifyKnownDeviceToken(token: string | undefined): boolean {
  return readKnownDeviceToken(token) !== null;
}

export function setKnownDeviceCookie(response: NextResponse, generation = 0) {
  const token = createKnownDeviceToken(generation);
  if (!token) return;
  response.cookies.set(KNOWN_DEVICE_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: KNOWN_DEVICE_MAX_AGE_SECONDS,
    path: "/",
  });
}

export function readKnownDevice(request: NextRequest): KnownDeviceMarker | null {
  return readKnownDeviceToken(request.cookies.get(KNOWN_DEVICE_COOKIE)?.value);
}

export function getAuthCookie(request: NextRequest) {
  return request.cookies.get(AUTH_COOKIE_NAME)?.value;
}
export function isAuthenticatedRequest(request: NextRequest) {
  return verifyAuthToken(getAuthCookie(request));
}
export function readAuthIdentity(request: NextRequest): AuthIdentity | null {
  return readAuthToken(getAuthCookie(request));
}

/** Expand an IPv6 address to its 8 hextets, or null when it is not one. */
export function ipv6Hextets(ip: string): string[] | null {
  const bare = ip.replace(/^\[|\]$/g, "").split("%")[0];
  if (!bare.includes(":")) return null;
  const halves = bare.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  // An embedded IPv4 tail ("::ffff:1.2.3.4") counts as two hextets.
  const last = tail.length ? tail[tail.length - 1] : head[head.length - 1];
  const v4 = last && last.includes(".") ? 1 : 0;
  const fill = 8 - head.length - tail.length - v4;
  if (halves.length === 1 && fill !== 0) return null;
  const all = [...head, ...Array(Math.max(fill, 0)).fill("0"), ...tail];
  if (!all.every((h) => /^[0-9a-f]{1,4}$/i.test(h) || h.includes("."))) return null;
  return all.map((h) => (h.includes(".") ? h : h.toLowerCase().padStart(4, "0")));
}

/**
 * The bucket a caller's address falls in. IPv6 is bucketed by /64 — one
 * subscriber typically holds a whole /64, so keying on the full /128 gave an
 * attacker unlimited "clients" (review of 3b). An IPv4-mapped IPv6 address
 * is its IPv4 address.
 */
export function clientBucket(ip: string): string {
  const hextets = ipv6Hextets(ip.trim());
  if (!hextets) return ip.trim() || "unknown";
  const last = hextets[hextets.length - 1];
  if (last.includes(".") && hextets.slice(0, 5).every((h) => h === "0000") && hextets[5] === "ffff") return last;
  return `${hextets.slice(0, 4).join(":")}::/64`;
}

/**
 * Who is calling, for the per-client bucket. `x-real-ip` is what the platform
 * (Vercel) sets from the connecting socket; `x-forwarded-for` is a fallback
 * for other proxies. Locally neither is trustworthy — which is one reason the
 * GLOBAL bucket exists.
 */
export function getClientIdentifier(request: NextRequest) {
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return clientBucket(realIp);
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return clientBucket(forwardedFor.split(",")[0]?.trim() || "unknown");
  }
  return "unknown";
}
