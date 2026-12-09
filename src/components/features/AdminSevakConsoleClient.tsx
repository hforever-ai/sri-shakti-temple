"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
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
      setStatusMsg("Live Ticker updated across the entire temple website!");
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
      <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--gold)] p-5 bg-[var(--night)] text-[var(--cream)]">
        <div>
          <div className="text-xs uppercase tracking-widest text-[var(--gold-b)] font-semibold">
            Active Session · Roles: {roles.join(", ")}
          </div>
          <h2 className="font-display text-2xl font-bold text-white">{staffName}</h2>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="tap-target btn-o"
        >
          Sign Out
        </button>
      </div>

      {statusMsg && (
        <div className="bg-[#DCFCE7] border border-[#86EFAC] px-4 py-3 text-sm font-semibold text-[#14532D]">
          {statusMsg}
        </div>
      )}

      {/* Module 1: Sevak Desk Bucket-2 Drop-off Check-In (SST-XXXX) */}
      <section className="ppt-box-single">
        <div className="ppt-box-head-single">
          <h3>Sevak Desk · Bucket-2 Goods Drop-Off Check-In (SST-ID)</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (searchId.trim()) handleCheckin(searchId.trim());
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter SST-1042"
              className="border border-[var(--sand)] bg-white px-3 py-1.5 text-sm font-semibold text-[var(--text)] uppercase"
            />
            <button
              type="submit"
              disabled={busy}
              className="bg-[#166534] text-white px-4 py-1.5 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Mark Received ✓
            </button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="ppt-table-merged">
            <thead>
              <tr>
                <th>Signup ID</th>
                <th>Temple Need</th>
                <th>Devotee</th>
                <th>Due Date</th>
                <th>Status / IRS Ack</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {pledges.map((p) => (
                <tr key={p.id}>
                  <td className="font-semibold text-[var(--crimson-d)]">{p.signup_id}</td>
                  <td>
                    {p.need_name} · Set {p.set_number} ({p.quantity_in_set} {p.unit_name})
                  </td>
                  <td>
                    {p.donor_name} <span className="text-xs text-[var(--textm)]">({p.donor_phone})</span>
                  </td>
                  <td>{p.agreed_due_date}</td>
                  <td>
                    {p.pledge_status === "FULFILLED" ? (
                      <span className="inline-block bg-[#DCFCE7] border border-[#86EFAC] text-[#14532D] px-2.5 py-1 text-xs font-semibold">
                        FULFILLED {p.in_kind_receipt_number ? `· ${p.in_kind_receipt_number}` : ""}
                      </span>
                    ) : (
                      <span className="inline-block bg-[#FEF3C7] border border-[#FCD34D] text-[#78350F] px-2.5 py-1 text-xs font-semibold">
                        {p.pledge_status}
                      </span>
                    )}
                  </td>
                  <td>
                    {p.pledge_status === "PLEDGED" && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleCheckin(p.signup_id)}
                        className="bg-[#166534] text-white px-3 py-1.5 text-xs font-semibold uppercase tracking-wider cursor-pointer"
                      >
                        Receive &amp; Issue Ack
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
      <section className="sst-card sst-card-gold p-6 space-y-4">
        <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
          Board Spotlight Engine · Eligible Candidates (3-Month Cooldown Active)
        </h3>
        {candidates.length === 0 ? (
          <p className="text-sm text-[var(--textm)]">All eligible families featured within current 3-month cooldown.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {candidates.map((c) => (
              <div key={c.family_id} className="border border-[var(--sand)] bg-[var(--cream)] p-4 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-[var(--purple)]">
                    {c.candidate_track}
                  </div>
                  <div className="font-display text-lg font-bold text-[var(--crimson-d)]">{c.family_display_name}</div>
                  <div className="text-xs text-[var(--textm)]">
                    Month: {formatUsdFromCents(c.current_month_donated_cents)} · Lifetime:{" "}
                    {formatUsdFromCents(c.lifetime_donated_cents)} · Score: {c.composite_seva_score}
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
                  className="tap-target btn-p shrink-0"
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
        <section className="sst-card p-6 space-y-3">
          <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
            Morning Sankalp Sheet for Pt. Suresh Acharya
          </h3>
          <ul className="divide-y divide-[var(--sand)] text-sm max-h-72 overflow-y-auto">
            {sankalpSheet.map((s) => (
              <li key={`${s.kind}-${s.reference}-${s.sankalpNames}`} className="py-3">
                <div className="font-semibold text-[var(--crimson-d)]">
                  {s.serviceName} · {s.reference}
                </div>
                <div className="text-[var(--textm)]">
                  Yajman: <strong>{s.sankalpNames}</strong> {s.gotra ? `(Gotra: ${s.gotra})` : ""} · {s.scheduledLabel}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <form onSubmit={handlePublishTicker} className="sst-card sst-card-saffron p-6 space-y-3">
          <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
            Push Live Announcement to Pulse Ticker
          </h3>
          <select value={tickerBadge} onChange={(e) => setTickerBadge(e.target.value)} className="sst-input">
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
            className="sst-input"
          />
          <input
            value={tickerTextHi}
            onChange={(e) => setTickerTextHi(e.target.value)}
            placeholder="Hindi announcement (optional)"
            className="sst-input"
          />
          <button type="submit" disabled={busy} className="tap-target w-full btn-p">
            Publish Live to Ticker
          </button>
        </form>
      </div>
    </div>
  );
}
