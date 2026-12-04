import { NextRequest, NextResponse } from "next/server";
import { listUserOverviews } from "@/lib/users";
import { requireOwner } from "@/lib/accounts";

// GET /api/admin/users — the owner's overview of everyone using Pitaya:
// created, last login, last use, which devices are connected, and AI spend
// this month. Cookie-gated by proxy.ts like every /api route. Today the only
// cookie was the owner's PIN login; since accounts (phase 2b) it also checks
// the signed-in person is the owner.
export async function GET(request: NextRequest) {
  if (!(await requireOwner(request))) return NextResponse.json({ error: "Owner only" }, { status: 403 });
  try {
    const users = await listUserOverviews();
    return NextResponse.json({ users, checkedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Admin users overview failed:", error);
    return NextResponse.json({ error: "Could not load users" }, { status: 500 });
  }
}
