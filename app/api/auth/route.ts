import { NextRequest, NextResponse } from "next/server";
import { recordOwnerLogin } from "@/lib/users";
import { ownerIdentity, sessionUser } from "@/lib/accounts";
import { secretErrorResponse } from "@/lib/secret-errors";
import {
  authSecretProblems,
  clearAuthCookie,
  readAuthIdentity,
  setAuthCookie,
  setKnownDeviceCookie,
} from "@/lib/auth";
import { pinConfigured } from "@/lib/pin-auth";
import { attemptPin, lockedResponseInit } from "@/lib/pin-attempt";
import { getMarkerGeneration } from "@/lib/security-settings";

// The web login. The PIN is checked against `auth_credentials` (lib/pin-auth),
// the same row device pairing uses — one PIN, one place (SEC-004). In
// production the route refuses, loudly, while a signing secret is missing
// (SEC-001/002): a 503 whose body names the variable, and a log line to match.
// The build-time preflight (scripts/security-preflight.mjs) should have
// stopped such a deploy first; this is the second line.

function serverNotConfigured(): NextResponse | null {
  const problems = authSecretProblems();
  if (problems.length === 0) return null;
  const line = problems.map((p) => `${p.variable} is ${p.reason}`).join("; ");
  console.error(
    `[auth] refusing to sign in: ${line}. Set it in Vercel → Environment Variables (openssl rand -hex 32, 32+ characters) and redeploy.`
  );
  return NextResponse.json(
    {
      error: `Server is not configured: ${line}. Set it in Vercel and redeploy.`,
      missing: problems.map((p) => p.variable),
    },
    { status: 503 }
  );
}

const PIN_NOT_CONFIGURED = "APP_PIN is not configured. Set one before unlocking the app.";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => ({}))) as { pin?: unknown };
    const pin = typeof body.pin === "string" ? body.pin : "";

    if (!(await pinConfigured())) {
      return NextResponse.json({ error: PIN_NOT_CONFIGURED }, { status: 503 });
    }
    const notConfigured = serverNotConfigured();
    if (notConfigured) return notConfigured;

    const attempt = await attemptPin(request, "auth-login", pin);
    if (attempt.status === "locked") {
      return NextResponse.json(
        { error: "Too many attempts. Try again in a few minutes." },
        lockedResponseInit(attempt.retryAfterSeconds)
      );
    }
    if (attempt.status === "ok") {
      await recordOwnerLogin();
      const response = NextResponse.json({ success: true, role: "owner" });
      // The PIN is the owner's door, so its cookie names the owner (phase 2b).
      setAuthCookie(response, await ownerIdentity());
      setKnownDeviceCookie(response, await getMarkerGeneration());
      return response;
    }
    return NextResponse.json({ error: "Invalid PIN" }, { status: 401 });
  } catch (error) {
    const named = secretErrorResponse(error);
    if (named) return named;
    console.error("Auth error:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Authentication failed" }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  if (!(await pinConfigured())) {
    return NextResponse.json(
      { authenticated: false, configured: false, error: PIN_NOT_CONFIGURED },
      { status: 503 }
    );
  }
  const notConfigured = serverNotConfigured();
  if (notConfigured) return notConfigured;

  // Checked against the database, not only the signature: a turned-off
  // account or a cookie from before a password reset answers 401 here.
  let user: Awaited<ReturnType<typeof sessionUser>>;
  try {
    user = await sessionUser(request);
  } catch (error) {
    // The users table is unreachable. Fall back to what the proxy trusts —
    // the signature — for the owner, so the PIN door never depends on it.
    console.warn("[auth] session check fell back to the signature:", (error as Error)?.message);
    if (readAuthIdentity(request)?.role === "owner") {
      return NextResponse.json({ authenticated: true, configured: true });
    }
    user = null;
  }
  if (user) {
    return NextResponse.json({
      authenticated: true,
      configured: true,
      user: { id: user.id, role: user.role, displayName: user.displayName, email: user.email, hasPassword: user.hasPassword },
    });
  }

  const response = NextResponse.json({ authenticated: false, configured: true }, { status: 401 });
  clearAuthCookie(response);
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  clearAuthCookie(response);
  return response;
}
