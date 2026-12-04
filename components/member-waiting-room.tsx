"use client";

// What a member sees after signing in, until their own space in Pitaya
// exists (multi-user phase 3). Every data table is still the owner's, so the
// server walls members off from all of it (proxy.ts); this screen says so
// plainly and lets them manage their sign-in.

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { PitayaLogo } from "@/components/pitaya-icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface MemberInfo {
  displayName: string;
  email: string | null;
  role: string;
}

const field =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary";

export function MemberWaitingRoom({ member, onSignedOut }: { member: MemberInfo; onSignedOut: () => void }) {
  const [changing, setChanging] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);

  const signOut = async () => {
    try {
      await fetch("/api/auth", { method: "DELETE" });
    } finally {
      try {
        sessionStorage.removeItem("pitaya:auth-ok-until");
      } catch {}
      onSignedOut();
    }
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/account", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: current, newPassword: next }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setNote({ ok: false, text: body.error || "Could not change it." });
        return;
      }
      setNote({ ok: true, text: "Password changed. Other devices are signed out." });
      setCurrent("");
      setNext("");
      setChanging(false);
    } catch {
      setNote({ ok: false, text: "Something went wrong." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <Card className="w-full max-w-xs">
        <CardHeader className="pb-3 text-center">
          <div className="mx-auto mb-4">
            <PitayaLogo size={64} />
          </div>
          <CardTitle className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
            Welcome{member.displayName ? `, ${member.displayName}` : ""}
          </CardTitle>
          <p className="text-[13px] leading-relaxed text-muted-foreground">
            Your Pitaya account is ready. Your own space, where your workouts and meals will live, opens soon. When it
            does, you&apos;ll sign in here the same way.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {member.email && (
            <p className="text-center text-[11.5px] text-muted-foreground">Signed in as {member.email}</p>
          )}
          {changing ? (
            <form onSubmit={changePassword} className="space-y-3">
              <input
                type="password"
                autoComplete="current-password"
                placeholder="Current password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
                className={field}
                required
              />
              <input
                type="password"
                autoComplete="new-password"
                placeholder="New password (10+ characters)"
                value={next}
                onChange={(e) => setNext(e.target.value)}
                className={field}
                minLength={10}
                required
              />
              <Button type="submit" className="h-11 w-full rounded-xl" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save new password"}
              </Button>
            </form>
          ) : (
            <Button variant="outline" className="h-11 w-full rounded-xl" onClick={() => setChanging(true)}>
              Change password
            </Button>
          )}
          {note && (
            <p className={`text-center text-xs ${note.ok ? "text-muted-foreground" : "font-medium text-destructive"}`}>
              {note.text}
            </p>
          )}
          <Button variant="ghost" className="h-10 w-full rounded-xl text-muted-foreground" onClick={signOut}>
            Sign out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
