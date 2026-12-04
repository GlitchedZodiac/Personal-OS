import { NextRequest, NextResponse } from "next/server";
import { authSecretProblems, setAuthCookie } from "@/lib/auth";
import { AccountError, identityFor, signUpWithInvite } from "@/lib/accounts";
import { passwordProblem } from "@/lib/password";

// POST /api/auth/signup { token, email, displayName, password } — make an
// account from an owner's invite link (multi-user phase 2b). Its credential
// is the invite itself (32 random bytes, stored hashed, single use, 7 days),
// so proxy.ts lets it through by EXACT path.

export async function POST(request: NextRequest) {
  try {
    if (authSecretProblems().length > 0) {
      return NextResponse.json({ error: "Server is not configured. Try again later." }, { status: 503 });
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const problem = passwordProblem(body.password);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });

    const user = await signUpWithInvite({
      token: body.token,
      email: body.email,
      displayName: body.displayName,
      password: body.password as string,
    });
    const identity = identityFor(user);
    const response = NextResponse.json({ success: true, role: identity.role });
    setAuthCookie(response, identity);
    return response;
  } catch (error) {
    if (error instanceof AccountError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Sign-up failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not make the account. Try again." }, { status: 500 });
  }
}
