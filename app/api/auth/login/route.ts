import { after, NextRequest, NextResponse } from "next/server";
import { authSecretProblems, setAuthCookie, setKnownDeviceCookie } from "@/lib/auth";
import { checkPasswordLogin, identityFor, recordLogin } from "@/lib/accounts";
import { checkRateLimit } from "@/lib/rate-limit";
import { alertPinLockout, lockedResponseInit } from "@/lib/pin-attempt";
import { getMarkerGeneration } from "@/lib/security-settings";

// POST /api/auth/login { email, password } — Pitaya's own email login
// (multi-user phase 2b). Self-authenticating, so proxy.ts lets it through by
// EXACT path. The same limiter as the PIN door, on its own scope: 5 wrong
// tries per client in 10 minutes, and a global cap that alerts the owner.

const WRONG = "That email and password don't match.";

export async function POST(request: NextRequest) {
  try {
    const problems = authSecretProblems();
    if (problems.length > 0) {
      const line = problems.map((p) => `${p.variable} is ${p.reason}`).join("; ");
      return NextResponse.json({ error: `Server is not configured: ${line}.` }, { status: 503 });
    }
    const body = (await request.json().catch(() => ({}))) as { email?: unknown; password?: unknown };

    const limit = await checkRateLimit(request, "auth-email");
    if (!limit.allowed && !limit.exemptIfCorrect) {
      return NextResponse.json(
        { error: "Too many attempts. Try again in a few minutes." },
        lockedResponseInit(limit.retryAfterSeconds)
      );
    }

    const result = await checkPasswordLogin(body.email, body.password);
    if (result.status === "wrong") {
      const failure = await limit.registerFailure();
      if (failure.globalLockTriggered) after(() => alertPinLockout("auth-email", failure));
      if (!limit.allowed) {
        return NextResponse.json(
          { error: "Too many attempts. Try again in a few minutes." },
          lockedResponseInit(limit.retryAfterSeconds)
        );
      }
      return NextResponse.json({ error: WRONG }, { status: 401 });
    }
    await limit.reset();
    if (result.status === "disabled") {
      return NextResponse.json({ error: "This account is turned off. Ask the person who invited you." }, { status: 403 });
    }

    await recordLogin(result.user.id);
    const identity = identityFor(result.user);
    const response = NextResponse.json({ success: true, role: identity.role });
    setAuthCookie(response, identity);
    setKnownDeviceCookie(response, await getMarkerGeneration());
    return response;
  } catch (error) {
    console.error("Email login failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Sign-in failed. Try again." }, { status: 500 });
  }
}
