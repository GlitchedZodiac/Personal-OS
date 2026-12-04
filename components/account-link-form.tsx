"use client";

// The page an invite link or a password reset link opens (multi-user phase
// 2b). Checks the link first, then asks for what's needed: name, email and
// password to join; a new password to reset.

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { PitayaLogo } from "@/components/pitaya-icons";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const field =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary disabled:opacity-70";

interface LinkInfo {
  valid: boolean;
  email?: string | null;
  displayName?: string | null;
}

export function AccountLinkForm({ kind, token }: { kind: "invite" | "reset"; token: string }) {
  const [info, setInfo] = useState<LinkInfo | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!token) {
      setInfo({ valid: false });
      return;
    }
    fetch(`/api/auth/link?kind=${kind}&token=${encodeURIComponent(token)}`)
      .then((r) => r.json())
      .then((body: LinkInfo) => {
        setInfo(body);
        if (body.email) setEmail(body.email);
        if (body.displayName) setName(body.displayName);
      })
      .catch(() => setInfo({ valid: false }));
  }, [kind, token]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) {
      setError("The two passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(kind === "invite" ? "/api/auth/signup" : "/api/auth/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(kind === "invite" ? { token, email, displayName: name, password } : { token, password }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(body.error || "That didn't work. Try again.");
        return;
      }
      window.location.replace("/");
    } catch {
      setError("Something went wrong. Check your connection.");
    } finally {
      setBusy(false);
    }
  };

  const title = kind === "invite" ? "Join Pitaya" : "Set a new password";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      <Card className="w-full max-w-xs">
        <CardHeader className="pb-3 text-center">
          <div className="mx-auto mb-4">
            <PitayaLogo size={64} />
          </div>
          <CardTitle className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
            {title}
          </CardTitle>
          {info?.valid && kind === "reset" && info.email && (
            <p className="text-[12.5px] text-muted-foreground">For {info.email}</p>
          )}
        </CardHeader>
        <CardContent>
          {!info ? (
            <div className="flex justify-center py-6">
              <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
            </div>
          ) : !info.valid ? (
            <p className="py-2 text-center text-[13px] leading-relaxed text-muted-foreground">
              This link has expired or was already used. Ask the person who sent it for a new one.
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              {kind === "invite" && (
                <>
                  <input
                    placeholder="Your name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={field}
                    maxLength={60}
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={field}
                    disabled={Boolean(info.email)}
                    required
                  />
                </>
              )}
              <input
                type="password"
                placeholder="Password (10+ characters)"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={field}
                minLength={10}
                required
              />
              <input
                type="password"
                placeholder="Password again"
                autoComplete="new-password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className={field}
                minLength={10}
                required
              />
              {error && <p className="text-center text-xs font-medium text-destructive">{error}</p>}
              <Button type="submit" className="h-11 w-full rounded-xl" disabled={busy}>
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : kind === "invite" ? "Make my account" : "Save password"}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
