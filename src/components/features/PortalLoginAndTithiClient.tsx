"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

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
    <div className="max-w-md mx-auto sst-card sst-card-tri p-7 space-y-4">
      <h1 className="font-display text-2xl font-bold text-[var(--crimson-d)]">{heading}</h1>
      <p className="text-sm text-[var(--textm)]">
        Sign in with your Sri Shakti Temple family or Sevak credentials.
      </p>
      {errorMsg && <div className="bg-red-100 border border-red-300 px-3 py-2 text-xs text-red-900">{errorMsg}</div>}
      <form onSubmit={submitCredentials} className="space-y-3">
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="sst-input"
        />
        <input
          required
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          className="sst-input"
        />
        <button type="submit" disabled={busy} className="tap-target w-full btn-p">
          {busy ? "Signing In..." : "Sign In Securely"}
        </button>
      </form>
    </div>
  );
}
