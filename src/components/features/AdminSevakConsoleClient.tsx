"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Award, CheckCircle2, LogOut, Megaphone, PackageCheck, ScrollText } from "lucide-react";
import { formatUsdFromCents } from "@/lib/format";
import type { AdminPledgeDeskRow, PriestSankalpEntry } from "@/modules/admin-ops/models/admin.model";
import type { DonorCandidateRow } from "@/modules/patrons-spotlight/models/patrons.model";

interface Props {
  staffName: string;
  roles: string[];
  pledges: AdminPledgeDeskRow[];
  candidates: DonorCandidateRow[];
  sankalpSheet: PriestSankalpEntry[];
}

export function AdminSevakConsoleClient({
  staffName,
  roles,
  pledges,
  candidates,
  sankalpSheet,
}: Props) {
  const router = useRouter();
  const [searchId, setSearchId] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [tickerTextEn, setTickerTextEn] = useState("");
  const [tickerTextHi, setTickerTextHi] = useState("");
  const [tickerBadge, setTickerBadge] = useState("ALERT");
  const [busy, setBusy] = useState(false);

  async function handleCheckin(signupId: string) {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/needs-checkin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ signupId }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Check-in failed.");
      setStatusMsg(
        `Received ${json.result.signupId}! Status flipped GREEN (FULFILLED) and IRS In-Kind Ack ${json.result.receiptNumber} issued.`
      );
      setSearchId("");
      router.refresh();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function handlePublishTicker(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/ticker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          badgeType: tickerBadge,
          linkPath: "/needs",
          textEn: tickerTextEn,
          textHi: tickerTextHi || tickerTextEn,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Ticker publish failed.");
      setStatusMsg("Live Band-0 Sacred Ticker updated across the entire temple website!");
      setTickerTextEn("");
      setTickerTextHi("");
      router.refresh();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function handleApproveSpotlight(familyId: string, category: "PATRON_PILLAR" | "COMMUNITY_SEVA_CHAMPION") {
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/admin/spotlight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ familyId, category }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Approval failed.");
      setStatusMsg(`Published Monthly Spotlight (${category}) to Homepage!`);
      router.refresh();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Error");
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--gold-b)] p-4 bg-[var(--night)] text-[var(--cream)]">
        <div>
          <div className="text-xs uppercase tracking-wider text-[var(--gold-b)] font-bold">
            Active Session · Roles: {roles.join(", ")}
          </div>
          <h2 className="font-display text-2xl font-bold">{staffName}</h2>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="tap-target inline-flex items-center gap-2 rounded-full border border-[var(--gold-b)]/40 px-4 py-2 text-xs font-semibold text-[var(--gold-pale)] hover:bg-[var(--crimson)]"
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </button>
      </div>

      {statusMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-4 py-3 text-sm font-semibold text-emerald-900">
          {statusMsg}
        </div>
      )}

      {/* Module 1: Sevak Desk Bucket-2 Drop-off Check-In (SST-XXXX) */}
      <section className="card-sacred p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
            <PackageCheck className="h-5 w-5" />
            <span>Sevak Desk · Bucket-2 Goods Drop-Off Check-In (SST-ID)</span>
          </h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchId.trim()) handleCheckin(searchId.trim());
            }}
            className="flex gap-2"
          >
            <input
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter SST-1042"
              className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2 text-sm font-bold uppercase"
            />
            <button
              type="submit"
              disabled={busy}
              className="tap-target rounded-full bg-emerald-700 text-white px-4 py-2 text-xs font-bold"
            >
              Mark Received ✓
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-gold)] text-[var(--text-muted)]">
                <th className="py-2 pr-3">Signup ID</th>
                <th className="py-2 pr-3">Temple Need</th>
                <th className="py-2 pr-3">Devotee</th>
                <th className="py-2 pr-3">Due Date</th>
                <th className="py-2 pr-3">Status / IRS Ack</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody>
              {pledges.map((p) => (
                <tr key={p.id} className="border-b border-[var(--border-gold)]/50">
                  <td className="py-2.5 pr-3 font-bold text-[var(--crimson-dk)]">{p.signup_id}</td>
                  <td className="py-2.5 pr-3">
                    {p.need_name} · Set {p.set_number} ({p.quantity_in_set} {p.unit_name})
                  </td>
                  <td className="py-2.5 pr-3">
                    {p.donor_name} <span className="text-xs text-[var(--text-muted)]">({p.donor_phone})</span>
                  </td>
                  <td className="py-2.5 pr-3">{p.agreed_due_date}</td>
                  <td className="py-2.5 pr-3">
                    {p.pledge_status === "FULFILLED" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 text-emerald-900 px-2.5 py-0.5 text-xs font-bold">
                        <CheckCircle2 className="h-3.5 w-3.5" /> FULFILLED {p.in_kind_receipt_number ? `· ${p.in_kind_receipt_number}` : ""}
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full bg-amber-100 text-amber-900 px-2.5 py-0.5 text-xs font-bold">
                        {p.pledge_status}
                      </span>
                    )}
                  </td>
                  <td className="py-2.5">
                    {p.pledge_status === "PLEDGED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleCheckin(p.signup_id)}
                        className="rounded-full bg-emerald-700 text-white px-3 py-1 text-xs font-bold hover:bg-emerald-800"
                      >
                        Receive & Issue Ack
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Module 2: Donor of the Month Spotlight Candidates */}
      <section className="card-sacred p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
          <Award className="h-5 w-5" />
          <span>Board Spotlight Engine · Eligible Candidates (3-Month Cooldown Active)</span>
        </h3>
        {candidates.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">All eligible families featured within current 3-month cooldown.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {candidates.map((c) => (
              <div key={c.family_id} className="rounded-xl border border-[var(--border-gold)] bg-[var(--cream)] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-[var(--purple)]">{c.candidate_track}</div>
                  <div className="font-display text-lg font-bold">{c.family_display_name}</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    Month: {formatUsdFromCents(c.current_month_donated_cents)} · Lifetime: {formatUsdFromCents(c.lifetime_donated_cents)} · Score: {c.composite_seva_score}
                  </div>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() =>
                    handleApproveSpotlight(
                      c.family_id,
                      c.candidate_track === "PATRON_PILLAR" ? "PATRON_PILLAR" : "COMMUNITY_SEVA_CHAMPION"
                    )
                  }
                  className="tap-target rounded-full bg-[var(--crimson)] text-white px-4 py-2 text-xs font-bold shrink-0"
                >
                  Publish Winner
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Module 3: Priest Daily Sankalp Sheet & Band-0 Ticker Publisher */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card-sacred p-6 space-y-3">
          <h3 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
            <ScrollText className="h-5 w-5" />
            <span>Morning Sankalp Sheet for Pt. Suresh Acharya</span>
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm max-h-64 overflow-y-auto">
            {sankalpSheet.map((s) => (
              <li key={`${s.kind}-${s.reference}-${s.sankalpNames}`} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-3">
                <div className="font-bold text-[var(--crimson-dk)]">
                  {s.serviceName} · {s.reference}
                </div>
                <div>
                  Yajman: <strong>{s.sankalpNames}</strong> {s.gotra ? `(Gotra: ${s.gotra})` : ""} · {s.scheduledLabel}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <form onSubmit={handlePublishTicker} className="card-sacred p-6 space-y-3">
          <h3 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
            <Megaphone className="h-5 w-5" />
            <span>Push Live Announcement to Band-0 Ticker</span>
          </h3>
          <select
            value={tickerBadge}
            onChange={(e) => setTickerBadge(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2 text-sm"
          >
            <option value="ALERT">ALERT (Weather / Urgent)</option>
            <option value="FESTIVAL">FESTIVAL</option>
            <option value="URGENT_NEED">URGENT NEED</option>
            <option value="YAJMAN">YAJMAN</option>
          </select>
          <input
            required
            value={tickerTextEn}
            onChange={(e) => setTickerTextEn(e.target.value)}
            placeholder="English announcement (e.g., Sunday Chandi Havan at 10 AM CT)"
            className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2 text-sm"
          />
          <input
            value={tickerTextHi}
            onChange={(e) => setTickerTextHi(e.target.value)}
            placeholder="Hindi announcement (optional)"
            className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={busy}
            className="tap-target w-full rounded-full bg-[var(--night)] text-[var(--gold-pale)] font-bold py-2.5 text-sm"
          >
            Publish Live to Band-0 Ticker
          </button>
        </form>
      </div>
    </div>
  );
}
