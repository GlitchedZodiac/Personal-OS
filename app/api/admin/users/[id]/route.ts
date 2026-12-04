import { NextRequest, NextResponse } from "next/server";
import { AccountError, createResetLink, linkFor, requireOwner, setUserDisabled } from "@/lib/accounts";
import { prisma } from "@/lib/prisma";

// POST /api/admin/users/:id { action } — the owner's controls for one person
// (multi-user phase 2b):
//  "reset-link" → { link, expiresAt }: a one-time password reset link (24 h)
//  "disable"    → turns the account off, ends its sign-ins and device tokens
//  "enable"     → turns it back on

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireOwner(request))) return NextResponse.json({ error: "Owner only" }, { status: 403 });
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as { action?: unknown };
  try {
    if (body.action === "reset-link") {
      const exists = await prisma.user.findUnique({ where: { id }, select: { id: true } });
      if (!exists) return NextResponse.json({ error: "No such person." }, { status: 404 });
      const link = await createResetLink(id);
      return NextResponse.json({ link: linkFor(request.nextUrl.origin, "reset", link.raw), expiresAt: link.expiresAt.toISOString() });
    }
    if (body.action === "disable" || body.action === "enable") {
      await setUserDisabled(id, body.action === "disable");
      return NextResponse.json({ success: true });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    if (error instanceof AccountError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("Admin user action failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not do that. Try again." }, { status: 500 });
  }
}
