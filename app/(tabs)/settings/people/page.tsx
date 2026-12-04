"use client";

// People (multi-user phase 2, 2026-12): the owner's view of everyone using
// Pitaya — when they joined, last login, last use, which devices are
// connected, and AI spend this month. Read-only. Data: /api/admin/users.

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
      {!users && !error && <p className="mt-5 text-[12.5px] text-muted-foreground">Loading…</p>}

      <div className="mt-5 space-y-3">
        {users?.map((u) => (
          <div key={u.id} className="rounded-[16px] bg-card p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="min-w-0 truncate text-[14px] font-semibold text-foreground">
                {u.displayName || u.email || "Unnamed"}
              </p>
              <span className="flex-none text-[10.5px] font-bold tracking-[0.14em] text-muted-foreground">
                {u.role === "owner" ? "OWNER" : "MEMBER"}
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
          </div>
        ))}
      </div>
    </div>
  );
}
