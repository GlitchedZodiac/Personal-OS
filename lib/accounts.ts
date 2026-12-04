import crypto from "crypto";
import type { NextRequest } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { readAuthIdentity, type AuthRole } from "@/lib/auth";
import { ensureOwnerUser, OWNER_ROLE } from "@/lib/users";
import { dummyPasswordHash, hashPassword, verifyPassword } from "@/lib/password";

// Accounts (multi-user phase 2b, 2026-12): Pitaya's own login. Email and
// password, sign-up by an invite link the owner makes, and password resets
// by a link the owner makes (Pitaya sends no email yet). The PIN keeps
// working as the owner's door.
//
// IMPORTANT until phase 3 lands: every data table is still the owner's.
// proxy.ts lets a member's cookie reach only the account routes, so a member
// can sign up and sign in but sees none of the owner's data.

export const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
export const RESET_TTL_MS = 24 * 60 * 60 * 1000;
export type TokenKind = "invite" | "reset";

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export function cleanDisplayName(value: unknown): string {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 60) : "";
}

export function hashToken(raw: string): string {
  return crypto.createHash("sha256").update(raw).digest("hex");
}

export function asRole(value: string): AuthRole {
  return value === OWNER_ROLE ? "owner" : "member";
}

export interface SessionUser {
  id: string;
  role: AuthRole;
  displayName: string;
  email: string | null;
  hasPassword: boolean;
  sessionVersion: number;
}

const sessionSelect = {
  id: true,
  role: true,
  displayName: true,
  email: true,
  passwordHash: true,
  sessionVersion: true,
  disabledAt: true,
} as const;

/**
 * The person a request's cookie belongs to, checked against the database:
 * null when there is no valid cookie, the account is turned off, or the
 * cookie predates a password reset. A cookie from before accounts existed is
 * the owner's.
 */
export async function sessionUser(request: NextRequest): Promise<SessionUser | null> {
  const identity = readAuthIdentity(request);
  if (!identity) return null;
  const userId = identity.uid ?? (await ensureOwnerUser()).id;
  const row = await prisma.user.findUnique({ where: { id: userId }, select: sessionSelect });
  if (!row || row.disabledAt) return null;
  if (identity.uid && identity.v !== row.sessionVersion) return null;
  if (identity.uid && asRole(row.role) !== identity.role) return null;
  return {
    id: row.id,
    role: asRole(row.role),
    displayName: row.displayName,
    email: row.email,
    hasPassword: Boolean(row.passwordHash),
    sessionVersion: row.sessionVersion,
  };
}

export async function requireOwner(request: NextRequest): Promise<SessionUser | null> {
  const user = await sessionUser(request);
  return user?.role === "owner" ? user : null;
}

/** The cookie identity for a user row. */
export function identityFor(user: { id: string; role: string; sessionVersion: number }) {
  return { uid: user.id, role: asRole(user.role), v: user.sessionVersion };
}

/**
 * The owner's cookie identity for the PIN door. Undefined when the users
 * table can't be reached: the PIN then signs the pre-accounts cookie, which
 * reads as the owner, so the PIN never stops working because of this table.
 */
export async function ownerIdentity() {
  try {
    const { id } = await ensureOwnerUser();
    const row = await prisma.user.findUniqueOrThrow({ where: { id }, select: { id: true, role: true, sessionVersion: true } });
    return identityFor(row);
  } catch (error) {
    console.warn("[accounts] owner identity unavailable, signing the legacy owner cookie:", (error as Error)?.message);
    return undefined;
  }
}

// ── Email + password ───────────────────────────────────────────────────────

export type PasswordLogin =
  | { status: "ok"; user: { id: string; role: string; sessionVersion: number } }
  | { status: "wrong" }
  | { status: "disabled" };

export async function checkPasswordLogin(emailInput: unknown, password: unknown): Promise<PasswordLogin> {
  const email = normalizeEmail(emailInput);
  const pw = typeof password === "string" ? password : "";
  const row = email
    ? await prisma.user.findUnique({
        where: { email },
        select: { id: true, role: true, sessionVersion: true, passwordHash: true, disabledAt: true },
      })
    : null;
  if (!row?.passwordHash) {
    // Spend the same time as a real check, so timing doesn't say which emails exist.
    await verifyPassword(pw, await dummyPasswordHash());
    return { status: "wrong" };
  }
  if (!(await verifyPassword(pw, row.passwordHash))) return { status: "wrong" };
  if (row.disabledAt) return { status: "disabled" };
  return { status: "ok", user: row };
}

export async function recordLogin(userId: string, at = new Date()) {
  try {
    await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: at } });
  } catch (error) {
    console.warn("[accounts] could not record the login:", (error as Error)?.message);
  }
}

// ── One-time links ─────────────────────────────────────────────────────────

export async function createInvite(input: { email?: string | null; displayName?: string }) {
  const raw = crypto.randomBytes(32).toString("base64url");
  const row = await prisma.userToken.create({
    data: {
      kind: "invite",
      tokenHash: hashToken(raw),
      email: input.email ?? null,
      displayName: input.displayName || null,
      role: "member",
      expiresAt: new Date(Date.now() + INVITE_TTL_MS),
    },
    select: { id: true, expiresAt: true },
  });
  return { raw, ...row };
}

/** A reset link for one account. Older unused reset links for it stop working. */
export async function createResetLink(userId: string) {
  const raw = crypto.randomBytes(32).toString("base64url");
  const now = new Date();
  await prisma.userToken.updateMany({ where: { kind: "reset", userId, usedAt: null }, data: { usedAt: now } });
  const row = await prisma.userToken.create({
    data: { kind: "reset", tokenHash: hashToken(raw), userId, expiresAt: new Date(now.getTime() + RESET_TTL_MS) },
    select: { id: true, expiresAt: true },
  });
  return { raw, ...row };
}

export async function findUsableToken(raw: unknown, kind: TokenKind) {
  if (typeof raw !== "string" || raw.length < 20 || raw.length > 200) return null;
  const row = await prisma.userToken.findUnique({
    where: { tokenHash: hashToken(raw) },
    include: { user: { select: { id: true, email: true, displayName: true, disabledAt: true } } },
  });
  if (!row || row.kind !== kind || row.usedAt || row.expiresAt <= new Date()) return null;
  if (kind === "reset" && (!row.user || row.user.disabledAt)) return null;
  return row;
}

export class AccountError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

/** Use an invite: make the account and spend the link, together. */
export async function signUpWithInvite(input: { token: unknown; email: unknown; displayName: unknown; password: string }) {
  const invite = await findUsableToken(input.token, "invite");
  if (!invite) throw new AccountError("This invite link has expired or was already used. Ask for a new one.", 410);
  const email = invite.email ?? normalizeEmail(input.email);
  if (!email) throw new AccountError("Enter a valid email address.", 400);
  const displayName = cleanDisplayName(input.displayName) || invite.displayName || email.split("@")[0];
  const passwordHash = await hashPassword(input.password);
  try {
    return await prisma.$transaction(async (tx) => {
      const spent = await tx.userToken.updateMany({
        where: { id: invite.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      if (spent.count !== 1) throw new AccountError("This invite link was just used. Ask for a new one.", 410);
      const user = await tx.user.create({
        data: { email, displayName, role: "member", passwordHash, passwordUpdatedAt: new Date(), lastLoginAt: new Date() },
        select: { id: true, role: true, sessionVersion: true },
      });
      await tx.userToken.update({ where: { id: invite.id }, data: { userId: user.id } });
      return user;
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AccountError("That email already has a Pitaya account. Sign in instead.", 409);
    }
    throw error;
  }
}

/** Use a reset link: new password, and every older sign-in for the account ends. */
export async function resetPasswordWithLink(token: unknown, password: string) {
  const link = await findUsableToken(token, "reset");
  if (!link?.userId) throw new AccountError("This reset link has expired or was already used. Ask for a new one.", 410);
  const passwordHash = await hashPassword(password);
  return prisma.$transaction(async (tx) => {
    const spent = await tx.userToken.updateMany({ where: { id: link.id, usedAt: null }, data: { usedAt: new Date() } });
    if (spent.count !== 1) throw new AccountError("This reset link was just used. Ask for a new one.", 410);
    return tx.user.update({
      where: { id: link.userId! },
      data: { passwordHash, passwordUpdatedAt: new Date(), sessionVersion: { increment: 1 }, lastLoginAt: new Date() },
      select: { id: true, role: true, sessionVersion: true },
    });
  });
}

/** Turn an account off or on. Off also ends its sign-ins and its device and connector tokens. */
export async function setUserDisabled(userId: string, disabled: boolean) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!user) throw new AccountError("No such person.", 404);
  if (user.role === OWNER_ROLE) throw new AccountError("The owner account can't be turned off.", 400);
  const now = new Date();
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: disabled ? { disabledAt: now, sessionVersion: { increment: 1 } } : { disabledAt: null },
    }),
    ...(disabled
      ? [prisma.deviceSession.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: now } })]
      : []),
  ]);
}

/** The link a token is used at. */
export function linkFor(origin: string, kind: TokenKind, raw: string) {
  return `${origin.replace(/\/$/, "")}/${kind === "invite" ? "join" : "reset"}?token=${encodeURIComponent(raw)}`;
}
