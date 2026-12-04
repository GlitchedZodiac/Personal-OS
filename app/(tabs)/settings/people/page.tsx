"use client";

// People (multi-user phase 2, 2026-12): the owner's view of everyone using
// Pitaya — when they joined, last login, last use, which devices are
// connected, and AI spend this month. Data: /api/admin/users.
// Accounts (phase 2b): invite links, reset links, turning an account off,
// and the owner's own email sign-in. Pitaya sends no email yet, so every
// link is copied here and sent by hand.

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

interface UserOverview {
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
  hasPassword: boolean;
  disabled: boolean;
}

interface OpenInvite {
  id: string;
  email: string | null;
  displayName: string | null;
  expiresAt: string;
}

interface Me {
  email: string | null;
  hasPassword: boolean;
}

const field =
  "h-10 w-full rounded-[12px] border border-input bg-background px-3 text-[13px] outline-none focus:border-primary";
const smallButton =
  "rounded-full border border-input px-3 py-1.5 text-[11.5px] font-semibold text-foreground disabled:opacity-50";

function CopyLink({ link, note }: { link: string; note: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 rounded-[12px] bg-muted/60 p-3">
      <p className="break-all text-[11.5px] text-foreground">{link}</p>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground">{note}</span>
        <button
          type="button"
          className={smallButton}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}

function MySignIn() {
  const [me, setMe] = useState<Me | null>(null);
  const [email, setEmail] = useState("");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    fetch("/api/account", { cache: "no-store" })
      .then((r) => r.json())
      .then((b) => {
        if (b.user) {
          setMe(b.user);
          setEmail(b.user.email ?? "");
        }
      })
      .catch(() => {});
  }, []);

  if (!me) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const payload: Record<string, string> = { email };
      if (next) payload.newPassword = next;
      if (me.hasPassword) payload.currentPassword = current;
      const res = await fetch("/api/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNote({ ok: false, text: body.error || "Could not save." });
        return;
      }
      setMe(body.user);
      setCurrent("");
      setNext("");
      setOpen(false);
      setNote({ ok: true, text: "Saved. You can now sign in with this email and password, or your PIN." });
    } catch {
      setNote({ ok: false, text: "Something went wrong." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-5 rounded-[16px] bg-card p-4">
      <p className="text-[14px] font-semibold text-foreground">Your email sign-in</p>
      <p className="mt-1 text-[12px] leading-[1.55] text-muted-foreground">
        {me.hasPassword && me.email
          ? `You can sign in as ${me.email}, or with your PIN.`
          : "Optional. Your PIN keeps working either way."}
      </p>
      {open ? (
        <form onSubmit={save} className="mt-3 space-y-2">
          <input type="email" autoComplete="username" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} required />
          {me.hasPassword && (
            <input type="password" autoComplete="current-password" placeholder="Current password" value={current} onChange={(e) => setCurrent(e.target.value)} className={field} required />
          )}
          <input
            type="password"
            autoComplete="new-password"
            placeholder={me.hasPassword ? "New password (leave empty to keep)" : "Password (10+ characters)"}
            value={next}
            onChange={(e) => setNext(e.target.value)}
            className={field}
            minLength={10}
            required={!me.hasPassword}
          />
          <div className="flex gap-2">
            <button type="submit" className={smallButton} disabled={busy}>{busy ? "Saving…" : "Save"}</button>
            <button type="button" className={smallButton} onClick={() => setOpen(false)}>Cancel</button>
          </div>
        </form>
      ) : (
        <button type="button" className={`${smallButton} mt-3`} onClick={() => setOpen(true)}>
          {me.hasPassword ? "Change email or password" : "Set up email sign-in"}
        </button>
      )}
      {note && <p className={`mt-2 text-[11.5px] ${note.ok ? "text-muted-foreground" : "text-destructive"}`}>{note.text}</p>}
    </div>
  );
}

function InviteSomeone({ onChange }: { onChange: () => void }) {
  const [invites, setInvites] = useState<OpenInvite[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/invites", { cache: "no-store" }).catch(() => null);
    if (res?.ok) setInvites((await res.json()).invites ?? []);
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setLink(null);
    try {
      const res = await fetch("/api/admin/invites", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: name, email }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Could not make the invite.");
        return;
      }
      setLink(body.link);
      setName("");
      setEmail("");
      load();
      onChange();
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async (id: string) => {
    await fetch(`/api/admin/invites?id=${encodeURIComponent(id)}`, { method: "DELETE" }).catch(() => {});
    load();
  };

  return (
    <div className="mt-3 rounded-[16px] bg-card p-4">
      <p className="text-[14px] font-semibold text-foreground">Invite someone</p>
      <p className="mt-1 text-[12px] leading-[1.55] text-muted-foreground">
        Makes a one-time link that lasts 7 days. Send it yourself. Until their own space opens, people you invite can
        sign in but see none of your data.
      </p>
      <form onSubmit={create} className="mt-3 space-y-2">
        <input placeholder="Their name (optional)" value={name} onChange={(e) => setName(e.target.value)} className={field} maxLength={60} />
        <input type="email" placeholder="Their email (optional)" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
        <button type="submit" className={smallButton} disabled={busy}>{busy ? "Making…" : "Make invite link"}</button>
      </form>
      {error && <p className="mt-2 text-[11.5px] text-destructive">{error}</p>}
      {link && <CopyLink link={link} note="Works once, for 7 days." />}
      {invites.length > 0 && (
        <div className="mt-4 space-y-2">
          <p className="text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground">OPEN INVITES</p>
          {invites.map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-3 text-[12px]">
              <span className="min-w-0 truncate">
                {i.displayName || i.email || "Anyone with the link"}
                <span className="text-muted-foreground"> · until {new Date(i.expiresAt).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
              </span>
              <button type="button" className={smallButton} onClick={() => withdraw(i.id)}>Withdraw</button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MemberControls({ user, onChange }: { user: UserOverview; onChange: () => void }) {
  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const act = async (action: "reset-link" | "disable" | "enable") => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "Could not do that.");
        return;
      }
      if (action === "reset-link") setLink(body.link);
      else onChange();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" className={smallButton} disabled={busy || user.disabled} onClick={() => act("reset-link")}>
          Password reset link
        </button>
        <button type="button" className={smallButton} disabled={busy} onClick={() => act(user.disabled ? "enable" : "disable")}>
          {user.disabled ? "Turn account on" : "Turn account off"}
        </button>
      </div>
      {error && <p className="mt-2 text-[11.5px] text-destructive">{error}</p>}
      {link && <CopyLink link={link} note="Works once, for 24 hours." />}
    </>
  );
}

function when(iso: string | null): string {
  if (!iso) return "Never";
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60_000);
  if (mins < 2) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 14) return `${days} d ago`;
  return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function YesNo({ on }: { on: boolean }) {
  return (
    <span className={on ? "font-semibold text-[#3E7A54]" : "text-muted-foreground"}>
      {on ? "Yes" : "No"}
    </span>
  );
}

export default function PeoplePage() {
  const [users, setUsers] = useState<UserOverview[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/users", { cache: "no-store" });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Could not load people");
      setUsers(body.users ?? []);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="mx-auto max-w-lg px-4 pb-8 pt-12">
      <Link href="/settings" className="text-[12.5px] font-semibold text-muted-foreground">
        ‹ Settings
      </Link>
      <h1
        className="mt-2 text-[24px] font-bold tracking-[-0.02em] text-foreground"
        style={{ fontFamily: "var(--font-display)" }}
      >
        People
      </h1>
      <p className="mt-1.5 text-[12.5px] leading-[1.6] text-muted-foreground">
        Everyone with a Pitaya account, and how they use it. Only you can see this.
      </p>

      {error && <p className="mt-5 text-[12.5px] text-destructive">{error}</p>}

      {users && (
        <>
          <MySignIn />
          <InviteSomeone onChange={load} />
        </>
      )}
      {!users && !error && <p className="mt-5 text-[12.5px] text-muted-foreground">Loading…</p>}

      <div className="mt-5 space-y-3">
        {users?.map((u) => (
          <div key={u.id} className="rounded-[16px] bg-card p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 truncate text-[14px] font-semibold text-foreground">
                {u.displayName || u.email || "Unnamed"}
              </p>
              <span className="flex-none text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground">
                {u.role === "owner" ? "OWNER" : u.disabled ? "TURNED OFF" : "MEMBER"}
              </span>
            </div>
            {u.email && <p className="text-[11.5px] text-muted-foreground">{u.email}</p>}
            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px]">
              <dt className="text-muted-foreground">Joined</dt>
              <dd className="text-right">{when(u.createdAt)}</dd>
              <dt className="text-muted-foreground">Last login</dt>
              <dd className="text-right">{when(u.lastLoginAt)}</dd>
              <dt className="text-muted-foreground">Last use</dt>
              <dd className="text-right">{when(u.lastUseAt)}</dd>
              <dt className="text-muted-foreground">Watch connected</dt>
              <dd className="text-right"><YesNo on={u.watchConnected} /></dd>
              <dt className="text-muted-foreground">iPhone connected</dt>
              <dd className="text-right"><YesNo on={u.iphoneConnected} /></dd>
              <dt className="text-muted-foreground">Claude connected</dt>
              <dd className="text-right"><YesNo on={u.claudeConnected} /></dd>
              <dt className="text-muted-foreground">AI this month</dt>
              <dd className="text-right">${u.aiSpendThisMonthUsd.toFixed(2)}</dd>
            </dl>
            {u.role !== "owner" && <MemberControls user={u} onChange={load} />}
          </div>
        ))}
      </div>
    </div>
  );
}
