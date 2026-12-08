"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { KeyRound } from "lucide-react";

export function StaffOrFamilyLoginForm({ heading }: { heading: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function submitCredentials(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Sign in failed.");
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-md mx-auto card-sacred p-6 space-y-4">
      <div className="flex items-center gap-2 text-[var(--crimson-dk)]">
        <KeyRound className="h-5 w-5" />
        <h1 className="font-display text-2xl font-bold">{heading}</h1>
      </div>
      <p className="text-sm text-[var(--text-muted)]">
        Sign in with your Sri Shakti Temple family or Sevak credentials.
      </p>
      {errorMsg && <div className="rounded-lg bg-red-100 px-3 py-2 text-xs text-red-900">{errorMsg}</div>}
      <form onSubmit={submitCredentials} className="space-y-3">
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={busy}
          className="tap-target w-full rounded-full bg-[var(--crimson)] text-white font-bold py-3 text-sm"
        >
          {busy ? "Signing In..." : "Sign In Securely"}
        </button>
      </form>
    </div>
  );
}
