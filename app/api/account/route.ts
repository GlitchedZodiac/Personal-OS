import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { setAuthCookie } from "@/lib/auth";
import { cleanDisplayName, identityFor, normalizeEmail, sessionUser } from "@/lib/accounts";
import { hashPassword, passwordProblem, verifyPassword } from "@/lib/password";

// /api/account — the signed-in person's own account (multi-user phase 2b).
// One of the two places proxy.ts lets a member's cookie reach before their
// own data space exists (phase 3).
//  GET  → name, email, role, whether a password is set
//  PUT  { displayName?, email?, newPassword?, currentPassword? }
//       Changing the email or password needs the current password once one
//       is set. A new password ends every other sign-in for the account.

export async function GET(request: NextRequest) {
  const user = await sessionUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({
    user: { id: user.id, role: user.role, displayName: user.displayName, email: user.email, hasPassword: user.hasPassword },
  });
}

export async function PUT(request: NextRequest) {
  const user = await sessionUser(request);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  const data: Prisma.UserUpdateInput = {};
  if (body.displayName !== undefined) {
    const name = cleanDisplayName(body.displayName);
    if (!name) return NextResponse.json({ error: "Enter a name." }, { status: 400 });
    data.displayName = name;
  }

  const wantsEmail = body.email !== undefined;
  const wantsPassword = body.newPassword !== undefined;
  if (wantsEmail || wantsPassword) {
    if (user.hasPassword) {
      const row = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
      if (!(await verifyPassword(String(body.currentPassword ?? ""), row?.passwordHash))) {
        return NextResponse.json({ error: "Your current password isn't right." }, { status: 403 });
      }
    }
    if (wantsEmail) {
      const email = normalizeEmail(body.email);
      if (!email) return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
      data.email = email;
    }
    if (wantsPassword) {
      const problem = passwordProblem(body.newPassword);
      if (problem) return NextResponse.json({ error: problem }, { status: 400 });
      data.passwordHash = await hashPassword(body.newPassword as string);
      data.passwordUpdatedAt = new Date();
      data.sessionVersion = { increment: 1 };
    }
    if (!user.hasPassword && !wantsPassword) {
      return NextResponse.json({ error: "Set a password together with your email." }, { status: 400 });
    }
    if (!user.hasPassword && !wantsEmail && !user.email) {
      return NextResponse.json({ error: "Set an email together with your password." }, { status: 400 });
    }
  }

  if (Object.keys(data).length === 0) return NextResponse.json({ error: "Nothing to change." }, { status: 400 });

  try {
    const updated = await prisma.user.update({
      where: { id: user.id },
      data,
      select: { id: true, role: true, sessionVersion: true, displayName: true, email: true, passwordHash: true },
    });
    const response = NextResponse.json({
      user: {
        id: updated.id,
        role: identityFor(updated).role,
        displayName: updated.displayName,
        email: updated.email,
        hasPassword: Boolean(updated.passwordHash),
      },
    });
    // A new password bumped the session version: re-sign this browser so it stays in.
    if (wantsPassword) setAuthCookie(response, identityFor(updated));
    return response;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That email already has a Pitaya account." }, { status: 409 });
    }
    console.error("Account update failed:", error instanceof Error ? error.message : error);
    return NextResponse.json({ error: "Could not save. Try again." }, { status: 500 });
  }
}
