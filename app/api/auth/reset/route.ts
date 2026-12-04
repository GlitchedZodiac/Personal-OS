import { NextRequest, NextResponse } from "next/server";
import { authSecretProblems, setAuthCookie } from "@/lib/auth";
import { AccountError, identityFor, resetPasswordWithLink } from "@/lib/accounts";
import { passwordProblem } from "@/lib/password";

// POST /api/auth/reset { token, password } — set a new password from a reset
// link the owner made (multi-user phase 2b). Every older sign-in for that
// account stops working. Its credential is the link (single use, 24 hours),
// so proxy.ts lets it through by EXACT path.

export async function POST(request: NextRequest) {
  try {
    if (authSecretProblems().length > 0) {
      return NextResponse.json({ error: "Server is not configured. Try again later." }, { status: 503 });
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const problem = passwordProblem(body.password);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });

    const user = await resetPasswordWithLink(body.token, body.password as string);
    const identity = identityFor(user);
    const response = NextResponse.json({ success: true, role: identity.role });
    setAuthCookie(response, identity);
    return response;
  } catch (error) {
    if (error instanceof AccountError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Password reset failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not reset the password. Try again." }, { status: 500 });
  }
}
