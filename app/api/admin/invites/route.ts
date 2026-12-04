import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cleanDisplayName, createInvite, linkFor, normalizeEmail, requireOwner } from "@/lib/accounts";

// /api/admin/invites — the owner makes invite links (multi-user phase 2b).
// Pitaya sends no email yet, so the owner copies the link and sends it.
//  GET  → open (unused, unexpired) invites
//  POST { email?, displayName? } → { link, expiresAt }
//  DELETE ?id= → withdraw an open invite

export async function GET(request: NextRequest) {
  if (!(await requireOwner(request))) return NextResponse.json({ error: "Owner only" }, { status: 403 });
  const invites = await prisma.userToken.findMany({
    where: { kind: "invite", usedAt: null, expiresAt: { gt: new Date() } },
    orderBy: { createdAt: "desc" },
    select: { id: true, email: true, displayName: true, createdAt: true, expiresAt: true },
  });
  return NextResponse.json({ invites });
}

export async function POST(request: NextRequest) {
  if (!(await requireOwner(request))) return NextResponse.json({ error: "Owner only" }, { status: 403 });
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  let email: string | null = null;
  if (typeof body.email === "string" && body.email.trim()) {
    email = normalizeEmail(body.email);
    if (!email) return NextResponse.json({ error: "That email doesn't look right." }, { status: 400 });
    const taken = await prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (taken) return NextResponse.json({ error: "That email already has an account." }, { status: 409 });
  }
  const invite = await createInvite({ email, displayName: cleanDisplayName(body.displayName) });
  return NextResponse.json({
    id: invite.id,
    link: linkFor(request.nextUrl.origin, "invite", invite.raw),
    expiresAt: invite.expiresAt.toISOString(),
  });
}

export async function DELETE(request: NextRequest) {
  if (!(await requireOwner(request))) return NextResponse.json({ error: "Owner only" }, { status: 403 });
  const id = request.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.userToken.updateMany({ where: { id, kind: "invite", usedAt: null }, data: { usedAt: new Date(), expiresAt: new Date() } });
  return NextResponse.json({ success: true });
}
