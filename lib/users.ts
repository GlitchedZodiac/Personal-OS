import { prisma } from "@/lib/prisma";

// Users (multi-user phase 2, 2026-12). Today Pitaya still has exactly one
// person, the owner: the PIN login, every device token and every AI call
// belong to them. This file is the one place that answers "who is that?",
// so the step to real accounts changes this file rather than every caller.

export const OWNER_ROLE = "owner";

let cachedOwnerId: string | null = null;

/** For tests. */
export function clearOwnerCache() {
  cachedOwnerId = null;
}

/** The owner's row, created on first use. */
export async function ensureOwnerUser(): Promise<{ id: string }> {
  if (cachedOwnerId) return { id: cachedOwnerId };
  const existing = await prisma.user.findFirst({ where: { role: OWNER_ROLE }, select: { id: true } });
  if (existing) {
    cachedOwnerId = existing.id;
    return existing;
  }
  try {
    const created = await prisma.user.create({
      data: { role: OWNER_ROLE, displayName: "Owner" },
      select: { id: true },
    });
    cachedOwnerId = created.id;
    return created;
  } catch {
    // Another request created it first (users_single_owner): read theirs.
    const winner = await prisma.user.findFirst({ where: { role: OWNER_ROLE }, select: { id: true } });
    if (!winner) throw new Error("Could not create or find the owner user");
    cachedOwnerId = winner.id;
    return winner;
  }
}

/**
 * The owner's id, or null when the users table can't be reached. Bookkeeping
 * callers (device tokens, usage metering) must never fail because of it.
 */
export async function ownerIdOrNull(): Promise<string | null> {
  try {
    return (await ensureOwnerUser()).id;
  } catch {
    return null;
  }
}

/** Record a web sign-in. Never throws. */
export async function recordOwnerLogin(at = new Date()): Promise<void> {
  try {
    const { id } = await ensureOwnerUser();
    await prisma.user.update({ where: { id }, data: { lastLoginAt: at } });
  } catch (error) {
    console.warn("[users] could not record the login:", (error as Error)?.message);
  }
}

// ---------------------------------------------------------------------------
// Admin overview

export interface DeviceRow {
  deviceType: string | null;
  platform: string | null;
  revokedAt: Date | null;
  refreshExpiresAt: Date;
  lastSeenAt: Date;
}

export type DeviceKind = "watch" | "iphone" | "claude" | "other";

export function deviceKind(d: Pick<DeviceRow, "deviceType" | "platform">): DeviceKind {
  const type = (d.deviceType ?? "").toLowerCase();
  const platform = (d.platform ?? "").toLowerCase();
  if (type === "mcp") return "claude";
  if (type === "apple_watch" || platform === "watchos") return "watch";
  if (type === "iphone" || platform === "ios") return "iphone";
  return "other";
}

/** A token still in use: not revoked, and its refresh window still open. */
export function isActiveDevice(d: Pick<DeviceRow, "revokedAt" | "refreshExpiresAt">, now = new Date()): boolean {
  return d.revokedAt === null && d.refreshExpiresAt.getTime() > now.getTime();
}

export interface UserOverview {
  id: string;
  displayName: string;
  email: string | null;
  role: string;
  createdAt: string;
  lastLoginAt: string | null;
  lastUseAt: string | null;
  watchConnected: boolean;
  iphoneConnected: boolean;
  claudeConnected: boolean;
  activeDevices: number;
  aiSpendThisMonthUsd: number;
  /** Has an email + password sign-in. */
  hasPassword: boolean;
  disabled: boolean;
}

function latest(...dates: Array<Date | null | undefined>): Date | null {
  let best: Date | null = null;
  for (const d of dates) if (d && (!best || d > best)) best = d;
  return best;
}

/** One row per user for the admin screen, built from data already kept. */
export function summarizeUser(
  user: {
    id: string;
    displayName: string;
    email: string | null;
    role: string;
    createdAt: Date;
    lastLoginAt: Date | null;
    passwordHash?: string | null;
    disabledAt?: Date | null;
  },
  devices: DeviceRow[],
  lastAiAt: Date | null,
  aiSpendThisMonthUsd: number,
  now = new Date()
): UserOverview {
  const active = devices.filter((d) => isActiveDevice(d, now));
  const has = (k: DeviceKind) => active.some((d) => deviceKind(d) === k);
  const lastDevice = latest(...devices.map((d) => d.lastSeenAt));
  const lastUse = latest(user.lastLoginAt, lastDevice, lastAiAt);
  return {
    id: user.id,
    displayName: user.displayName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
    lastLoginAt: user.lastLoginAt?.toISOString() ?? null,
    lastUseAt: lastUse?.toISOString() ?? null,
    watchConnected: has("watch"),
    iphoneConnected: has("iphone"),
    claudeConnected: has("claude"),
    activeDevices: active.length,
    aiSpendThisMonthUsd: Math.round(aiSpendThisMonthUsd * 100) / 100,
    hasPassword: Boolean(user.passwordHash),
    disabled: Boolean(user.disabledAt),
  };
}

export async function listUserOverviews(now = new Date()): Promise<UserOverview[]> {
  await ensureOwnerUser();
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      displayName: true,
      email: true,
      role: true,
      createdAt: true,
      lastLoginAt: true,
      passwordHash: true,
      disabledAt: true,
      deviceSessions: {
        select: { deviceType: true, platform: true, revokedAt: true, refreshExpiresAt: true, lastSeenAt: true },
      },
    },
  });
  const [lastAi, spend] = await Promise.all([
    prisma.aIUsageEvent.groupBy({ by: ["userId"], _max: { createdAt: true } }),
    prisma.aIUsageEvent.groupBy({
      by: ["userId"],
      where: { createdAt: { gte: monthStart } },
      _sum: { costUsd: true },
    }),
  ]);
  const lastAiBy = new Map(lastAi.map((r) => [r.userId, r._max.createdAt ?? null]));
  const spendBy = new Map(spend.map((r) => [r.userId, Number(r._sum.costUsd ?? 0)]));
  return users.map((u) =>
    summarizeUser(u, u.deviceSessions, lastAiBy.get(u.id) ?? null, spendBy.get(u.id) ?? 0, now)
  );
}
