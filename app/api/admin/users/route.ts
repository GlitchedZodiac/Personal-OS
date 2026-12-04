import { NextResponse } from "next/server";
import { listUserOverviews } from "@/lib/users";

// GET /api/admin/users — the owner's overview of everyone using Pitaya:
// created, last login, last use, which devices are connected, and AI spend
// this month. Cookie-gated by proxy.ts like every /api route. Today the only
// cookie is the owner's PIN login; when accounts land, this checks the
// signed-in user's role is "owner" (multi-user plan, phase 2).
export async function GET() {
  try {
    const users = await listUserOverviews();
    return NextResponse.json({ users, checkedAt: new Date().toISOString() });
  } catch (error) {
    console.error("Admin users overview failed:", error);
    return NextResponse.json({ error: "Could not load users" }, { status: 500 });
  }
}
