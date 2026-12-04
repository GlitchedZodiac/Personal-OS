import { NextRequest, NextResponse } from "next/server";
import { findUsableToken } from "@/lib/accounts";

// GET /api/auth/link?kind=invite|reset&token=… — whether a one-time link
// still works, and what the sign-up or reset page should show (the invited
// email, or the account's email). Public by EXACT path: it reveals nothing
// without the 32-byte token.

export async function GET(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind") === "reset" ? "reset" : "invite";
  const row = await findUsableToken(request.nextUrl.searchParams.get("token"), kind).catch(() => null);
  if (!row) return NextResponse.json({ valid: false }, { status: 410 });
  return NextResponse.json({
    valid: true,
    kind,
    email: kind === "reset" ? row.user?.email ?? null : row.email,
    displayName: kind === "reset" ? row.user?.displayName ?? null : row.displayName,
    expiresAt: row.expiresAt.toISOString(),
  });
}
