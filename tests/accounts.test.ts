import crypto from "crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { createAuthToken, readAuthToken } from "@/lib/auth";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/password";
import { linkFor, normalizeEmail } from "@/lib/accounts";
import { proxy } from "@/proxy";

// Accounts (multi-user phase 2b, 2026-12): passwords, the cookie that names
// a person, and the member wall in the proxy.

const STRONG = crypto.randomBytes(32).toString("hex");

beforeEach(() => {
  vi.stubEnv("AUTH_COOKIE_SECRET", STRONG);
  vi.stubEnv("APP_AUTH_SECRET", STRONG);
});
afterEach(() => vi.unstubAllEnvs());

describe("passwords", () => {
  it("hashes with a fresh salt and verifies only the right password", async () => {
    const a = await hashPassword("correct horse battery");
    const b = await hashPassword("correct horse battery");
    expect(a).not.toBe(b);
    expect(a.startsWith("scrypt$32768$8$1$")).toBe(true);
    expect(await verifyPassword("correct horse battery", a)).toBe(true);
    expect(await verifyPassword("correct horse batterY", a)).toBe(false);
    expect(await verifyPassword("anything", null)).toBe(false);
    expect(await verifyPassword("anything", "bcrypt$nope")).toBe(false);
  });

  it("asks for 10+ characters and nothing silly", () => {
    expect(passwordProblem("short")).toMatch(/10/);
    expect(passwordProblem("aaaaaaaaaaaa")).toMatch(/repetitive/);
    expect(passwordProblem(42)).toBeTruthy();
    expect(passwordProblem("a fine long password")).toBeNull();
  });
});

describe("the sign-in cookie", () => {
  it("reads a cookie from before accounts as the owner, so nobody is signed out", () => {
    expect(readAuthToken(createAuthToken())).toEqual({ uid: null, role: "owner", v: 0 });
  });

  it("carries the person, role and session version", () => {
    const token = createAuthToken({ uid: "u-1", role: "member", v: 3 });
    expect(readAuthToken(token)).toEqual({ uid: "u-1", role: "member", v: 3 });
  });

  it("can't be promoted to owner by editing the payload", () => {
    const token = createAuthToken({ uid: "u-1", role: "member", v: 0 });
    const [payload, sig] = token.split(".");
    const body = JSON.parse(Buffer.from(payload, "base64url").toString());
    const forged = Buffer.from(JSON.stringify({ ...body, r: "owner" })).toString("base64url");
    expect(readAuthToken(`${forged}.${sig}`)).toBeNull();
  });
});

describe("the member wall", () => {
  const call = (path: string, token?: string, method = "GET") =>
    proxy(
      new NextRequest(`http://localhost${path}`, {
        method,
        headers: token ? { cookie: `auth=${token}` } : {},
      })
    );

  it("lets a member reach only their own account until their space exists", async () => {
    const member = createAuthToken({ uid: "m-1", role: "member", v: 0 });
    expect(call("/api/account", member).status).toBe(200);
    for (const path of ["/api/health/food", "/api/admin/users", "/api/ai/chat/stream", "/api/auth/update-pin", "/api/oauth/approve"]) {
      const res = call(path, member);
      expect(res.status, path).toBe(403);
      expect((await res.json()).code).toBe("account_not_ready");
    }
  });

  it("leaves the owner's access as it was, old cookie or new", () => {
    expect(call("/api/health/food", createAuthToken()).status).toBe(200);
    expect(call("/api/health/food", createAuthToken({ uid: "o-1", role: "owner", v: 0 })).status).toBe(200);
  });

  it("opens the email login, sign-up, reset and link check without a cookie, and nothing next to them", () => {
    for (const path of ["/api/auth/login", "/api/auth/signup", "/api/auth/reset"]) {
      expect(call(path, undefined, "POST").status, path).toBe(200);
    }
    expect(call("/api/auth/link").status).toBe(200);
    expect(call("/api/auth/login/x", undefined, "POST").status).toBe(401);
    expect(call("/api/account").status).toBe(401);
  });
});

describe("helpers", () => {
  it("normalizes emails and rejects junk", () => {
    expect(normalizeEmail("  Buddy@Example.COM ")).toBe("buddy@example.com");
    expect(normalizeEmail("not an email")).toBeNull();
    expect(normalizeEmail(undefined)).toBeNull();
  });

  it("builds the join and reset links", () => {
    expect(linkFor("https://x.app/", "invite", "abc")).toBe("https://x.app/join?token=abc");
    expect(linkFor("https://x.app", "reset", "a+b")).toBe("https://x.app/reset?token=a%2Bb");
  });
});
