"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatUsdFromCents } from "@/lib/format";
import type {
  Bucket1DonationResult,
  Bucket2PledgeConfirmation,
  TempleNeedSetRow,
  TempleNeedWithSets,
} from "@/modules/giving-needs/models/giving.model";

interface Props {
  needs: TempleNeedWithSets[];
  compact?: boolean;
  bucket1Heading: string;
  bucket2Heading: string;
  attributedPatronSlug?: string;
}

function formatSetQty(qty: number, unitName: string): string {
  const trimmed = unitName.trim();
  if (trimmed.startsWith(`${qty} `) || trimmed === String(qty)) {
    return trimmed;
  }
  return `${qty} ${trimmed}`;
}

export function TempleNeedsBoardClient({
  needs,
  compact = false,
  bucket1Heading,
  bucket2Heading,
  attributedPatronSlug,
}: Props) {
  const router = useRouter();
  const [bucketFilter, setBucketFilter] = useState<"ALL" | "BUCKET_1_MONEY" | "BUCKET_2_GOODS">("ALL");
  const [selectedSet, setSelectedSet] = useState<{ need: TempleNeedWithSets; set: TempleNeedSetRow } | null>(null);

  const [donorName, setDonorName] = useState("");
  const [donorPhone, setDonorPhone] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [dropoffWindow, setDropoffWindow] = useState("Sunday 11:30 AM Annadanam");
  const [dueDate, setDueDate] = useState("2026-12-27");
  const [paymentMethod, setPaymentMethod] = useState("STRIPE_CARD");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [pledgeSuccess, setPledgeSuccess] = useState<Bucket2PledgeConfirmation | null>(null);
  const [fundSuccess, setFundSuccess] = useState<Bucket1DonationResult | null>(null);

  const visibleNeeds = needs.filter((n) => bucketFilter === "ALL" || n.bucket_type === bucketFilter);

  function openSetModal(need: TempleNeedWithSets, set: TempleNeedSetRow) {
    setErrorMsg(null);
    setPledgeSuccess(null);
    setFundSuccess(null);
    setDueDate(set.due_date?.slice(0, 10) || "2026-12-27");
    setSelectedSet({ need, set });
  }

  async function handleSubmitModal(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSet) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      if (selectedSet.need.bucket_type === "BUCKET_1_MONEY") {
        const res = await fetch("/api/needs/fund", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amountCents: selectedSet.set.equivalent_amount_cents ?? 5100,
            donorName,
            donorEmail,
            paymentMethod,
            isAnonymous,
            needSetId: selectedSet.set.id,
            attributedPatronSlug: attributedPatronSlug ?? null,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.message ?? "Unable to process funding.");
        }
        setFundSuccess(json.result as Bucket1DonationResult);
        router.refresh();
      } else {
        const res = await fetch("/api/needs/pledge", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            needSetId: selectedSet.set.id,
            donorName,
            donorPhone,
            donorEmail,
            preferredDropoffWindow: dropoffWindow,
            agreedDueDate: dueDate,
            isAnonymous,
          }),
        });
        const json = await res.json();
        if (!res.ok) {
          throw new Error(json.message ?? "Unable to save pledge.");
        }
        setPledgeSuccess(json.confirmation as Bucket2PledgeConfirmation);
        router.refresh();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Architectural Bucket Filter Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--sand)] pb-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: "ALL", label: "All Needs" },
            { id: "BUCKET_1_MONEY", label: bucket1Heading },
            { id: "BUCKET_2_GOODS", label: bucket2Heading },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBucketFilter(tab.id as typeof bucketFilter)}
              className={`tap-target px-4 py-2 text-xs sm:text-sm font-semibold uppercase tracking-wider border transition cursor-pointer ${
                bucketFilter === tab.id
                  ? "bg-[var(--crimson)] text-white border-[var(--crimson)]"
                  : "bg-white text-[var(--crimson-d)] border-[var(--sand)] hover:border-[var(--crimson)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs uppercase tracking-wider font-semibold">
          <span className="inline-flex items-center gap-2 text-[#14532D]">
            <span className="inline-block h-2.5 w-2.5 bg-[#166534]" /> Fulfilled
          </span>
          <span className="inline-flex items-center gap-2 text-[#78350F]">
            <span className="inline-block h-2.5 w-2.5 bg-[#D97706]" /> Reserved (SST-ID)
          </span>
          <span className="inline-flex items-center gap-2 text-[var(--crimson-d)]">
            <span className="inline-block h-2.5 w-2.5 bg-[var(--crimson)]" /> Open Need
          </span>
        </div>
      </div>

      {/* Wide 2-Column Needs Cards (Zero Narrow 3-Col Truncation, Zero Nested Pill Boxes) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleNeeds.map((need) => {
          const isBucket1 = need.bucket_type === "BUCKET_1_MONEY";
          const pct = Math.round(
            ((need.fulfilledCount + need.pledgedCount * 0.5) / Math.max(1, need.total_sets_count)) * 100
          );
          return (
            <article
              key={need.id}
              className={`sst-card flex flex-col justify-between ${
                isBucket1 ? "border-t-4 border-t-[var(--crimson)]" : "border-t-4 border-t-[var(--saffron)]"
              }`}
            >
              <div className="p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <img
                    src={need.image_url}
                    alt={need.name}
                    className="h-20 w-20 object-cover shrink-0 border border-[var(--sand)]"
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`text-xs font-semibold uppercase tracking-widest ${
                          isBucket1 ? "text-[var(--crimson)]" : "text-[var(--saffron)]"
                        }`}
                      >
                        {isBucket1 ? "Bucket 1 · Monetary Equivalent" : "Bucket 2 · Physical Goods Drop-Off"}
                      </span>
                      <span className="text-xs font-semibold text-[var(--textm)]">
                        {need.fulfilledCount} of {need.total_sets_count} Sets Fulfilled
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold text-[var(--crimson-d)] leading-snug">
                      {need.name}
                    </h3>
                  </div>
                </div>

                <p className="text-sm sm:text-[15px] text-[var(--textm)] leading-relaxed">{need.description}</p>

                {/* Clean Horizontal Progress Track (ModernUI Horizon Pattern) */}
                <div className="h-1.5 w-full bg-[#EFE3CE]">
                  <div
                    className="h-full transition-all"
                    style={{
                      width: `${Math.min(100, pct)}%`,
                      backgroundColor: isBucket1 ? "#166534" : "#D07018",
                    }}
                  />
                </div>
              </div>

              {/* Flat Horizontal Divider Table Rows for Fractional Sets (Zero Truncation) */}
              <div className="border-t border-[var(--sand)] bg-[#FFFDF9] px-6 py-2">
                <table className="w-full border-collapse">
                  <tbody>
                    {need.sets.map((s) => {
                      const fulfilled = s.status === "FULFILLED";
                      const pledged = s.status === "PLEDGED";
                      return (
                        <tr
                          key={s.id}
                          className="border-b border-[var(--sand)]/70 last:border-b-0"
                        >
                          <td className="py-3 pr-3 text-sm sm:text-[15px] font-medium text-[var(--text)]">
                            Set {s.set_number} — {formatSetQty(s.quantity_in_set, need.unit_name)}
                          </td>
                          <td className="py-3 text-right whitespace-nowrap">
                            {fulfilled ? (
                              <span className="inline-block bg-[#DCFCE7] border border-[#86EFAC] text-[#14532D] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide">
                                FULFILLED ✓ {s.pledge_donor_display ? `· ${s.pledge_donor_display}` : ""}
                              </span>
                            ) : pledged ? (
                              <span className="inline-block bg-[#FEF3C7] border border-[#FCD34D] text-[#78350F] px-3 py-1.5 text-xs font-semibold uppercase tracking-wide">
                                RESERVED · {s.pledge_signup_id ?? "PENDING"}
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => openSetModal(need, s)}
                                className={`tap-target px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white cursor-pointer transition ${
                                  isBucket1
                                    ? "bg-[var(--crimson)] hover:bg-[var(--crimson-l)]"
                                    : "bg-[#B85A0E] hover:bg-[var(--saffron)]"
                                }`}
                              >
                                {isBucket1
                                  ? `Donate ${formatUsdFromCents(s.equivalent_amount_cents)} →`
                                  : "Sign Up · Get SST-ID →"}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </article>
          );
        })}
      </div>

      {compact && visibleNeeds.length > 0 && (
        <div className="text-center pt-2">
          <Link href="/needs" className="btn-p">
            View All 12 Active Temple Needs →
          </Link>
        </div>
      )}

      {/* Modal for Bucket 1 Instant Funding OR Bucket 2 SST-XXXX Signup */}
      {selectedSet && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 overflow-y-auto"
        >
          <div className="w-full max-w-lg bg-[var(--cream)] border border-[var(--gold)] border-t-4 border-t-[var(--crimson)] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--sand)] pb-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                  {selectedSet.need.bucket_type === "BUCKET_1_MONEY"
                    ? "Bucket 1 · Instant Monetary Fulfillment"
                    : "Bucket 2 · Physical Goods Drop-Off Signup"}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--crimson-d)] mt-0.5">
                  {selectedSet.need.name} — Set {selectedSet.set.set_number}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSet(null)}
                className="tap-target border border-[var(--sand)] bg-white px-3 py-1 text-sm font-semibold text-[var(--text)] cursor-pointer"
                aria-label="Close Dialog"
              >
                ✕
              </button>
            </div>

            {pledgeSuccess ? (
              <div className="bg-[#FEF3C7] border border-[#FCD34D] p-5 text-center space-y-3">
                <div className="inline-block bg-[#166534] text-white px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                  Set Reserved · Amber Pledged
                </div>
                <div className="text-sm text-[var(--textm)]">Your Unique Sevak Desk Signup ID:</div>
                <div className="font-display text-3xl font-bold tracking-wider text-[var(--crimson-d)]">
                  {pledgeSuccess.signupId}
                </div>
                <img
                  src={pledgeSuccess.qrSvgDataUrl}
                  alt={`QR Code ${pledgeSuccess.signupId}`}
                  className="mx-auto h-40 w-40 border border-[var(--sand)] bg-white p-2"
                />
                <p className="text-sm text-[var(--text)] leading-relaxed">
                  Please drop off <strong>{formatSetQty(pledgeSuccess.quantityInSet, pledgeSuccess.unitName)}</strong>{" "}
                  by <strong>{pledgeSuccess.agreedDueDate}</strong> at 1507 W Hebron Pkwy, Carrollton, TX. Show{" "}
                  <strong>{pledgeSuccess.signupId}</strong> at the Sevak Desk to mark this item{" "}
                  <strong className="text-[#14532D]">Green FULFILLED ✓</strong> and receive your IRS 501(c)(3) acknowledgment.
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedSet(null)}
                  className="tap-target w-full btn-p"
                >
                  Done
                </button>
              </div>
            ) : fundSuccess ? (
              <div className="bg-[#DCFCE7] border border-[#86EFAC] p-5 text-center space-y-3">
                <div className="inline-block bg-[#166534] text-white px-3 py-1 text-xs font-semibold uppercase tracking-wider">
                  Set Marked Green · Fulfilled ✓
                </div>
                <h4 className="font-display text-2xl font-bold text-[#14532D]">
                  Dhanyavaad! {formatUsdFromCents(fundSuccess.amountCents)} Received
                </h4>
                <p className="text-sm text-[#14532D]">
                  Reference: <strong>{fundSuccess.donationRef}</strong> · 501(c)(3) Receipt:{" "}
                  <strong>{fundSuccess.receiptNumber}</strong>
                </p>
                {fundSuccess.patronUnlockedSlug && (
                  <Link href={`/patrons/${fundSuccess.patronUnlockedSlug}`} className="dd-cta w-full">
                    View Your Unlocked Patron Legacy Page →
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedSet(null)}
                  className="tap-target w-full bg-[#14532D] text-white font-semibold py-3 text-sm uppercase tracking-wider cursor-pointer"
                >
                  Return to Temple Needs
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitModal} className="space-y-4">
                {errorMsg && (
                  <div className="bg-red-100 border border-red-300 px-3 py-2 text-sm text-red-900">{errorMsg}</div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                      Full Name / Family Name *
                    </label>
                    <input
                      required
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="e.g., Sunita & Rajesh Verma"
                      className="sst-input"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                      Email (for Receipt / Reminder) *
                    </label>
                    <input
                      required
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="family@example.com"
                      className="sst-input"
                    />
                  </div>
                </div>

                {selectedSet.need.bucket_type === "BUCKET_2_GOODS" ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                          Mobile Phone (SMS / WhatsApp) *
                        </label>
                        <input
                          required
                          value={donorPhone}
                          onChange={(e) => setDonorPhone(e.target.value)}
                          placeholder="+1 (469) 555-0199"
                          className="sst-input"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                          Committed Drop-Off Due Date *
                        </label>
                        <input
                          required
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="sst-input"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                        Preferred Temple Drop-Off Window
                      </label>
                      <select
                        value={dropoffWindow}
                        onChange={(e) => setDropoffWindow(e.target.value)}
                        className="sst-input"
                      >
                        <option>Morning Darshan (9:00 AM – 12:00 PM)</option>
                        <option>Tuesday Evening Hanuman Chalisa (6:30 – 8:00 PM)</option>
                        <option>Evening Aarti (5:30 PM – 8:30 PM)</option>
                        <option>Sunday 11:30 AM Annadanam</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                      Payment Method
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="sst-input"
                    >
                      <option value="STRIPE_CARD">
                        Card / Apple Pay / Google Pay ({formatUsdFromCents(selectedSet.set.equivalent_amount_cents)})
                      </option>
                      <option value="ZEFFY">
                        0%-Fee Zeffy Checkout ({formatUsdFromCents(selectedSet.set.equivalent_amount_cents)})
                      </option>
                      <option value="ZELLE">Zelle to donate@srishaktitemple.org</option>
                    </select>
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs text-[var(--textm)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>Keep our family name anonymous publicly (receipt &amp; Sevak record remain in your name)</span>
                </label>

                <button type="submit" disabled={submitting} className="tap-target w-full btn-p">
                  {submitting
                    ? "Processing..."
                    : selectedSet.need.bucket_type === "BUCKET_1_MONEY"
                    ? `Fulfill Need (${formatUsdFromCents(selectedSet.set.equivalent_amount_cents)}) & Turn Green`
                    : "Confirm Drop-Off Set & Generate SST-ID"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
