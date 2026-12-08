"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Clock, CreditCard, HandHeart, Package, QrCode, Sparkles, X } from "lucide-react";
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

  // Form state for modal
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
      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-2">
          {[
            { id: "ALL", label: "All Needs" },
            { id: "BUCKET_1_MONEY", label: bucket1Heading },
            { id: "BUCKET_2_GOODS", label: bucket2Heading },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBucketFilter(tab.id as typeof bucketFilter)}
              className={`tap-target rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition ${
                bucketFilter === tab.id
                  ? "bg-[var(--crimson)] text-white border-[var(--crimson)] shadow-xs"
                  : "bg-white text-[var(--text)] border-[var(--border-gold)] hover:border-[var(--crimson)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-medium">
          <span className="inline-flex items-center gap-1.5 text-emerald-800">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" /> Fulfilled
          </span>
          <span className="inline-flex items-center gap-1.5 text-amber-800">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Pledged (Due)
          </span>
          <span className="inline-flex items-center gap-1.5 text-red-800">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Open Need
          </span>
        </div>
      </div>

      {/* Needs Cards Grid */}
      <div className={`grid grid-cols-1 ${compact ? "md:grid-cols-2" : "md:grid-cols-2 xl:grid-cols-3"} gap-5`}>
        {visibleNeeds.map((need) => {
          const isBucket1 = need.bucket_type === "BUCKET_1_MONEY";
          const pct = Math.round(((need.fulfilledCount + need.pledgedCount * 0.5) / Math.max(1, need.total_sets_count)) * 100);
          return (
            <article key={need.id} className="card-sacred overflow-hidden flex flex-col">
              <div className="flex gap-3 p-4 border-b border-[var(--border-gold)] bg-[var(--cream-warm)]/40">
                <img
                  src={need.image_url}
                  alt={need.name}
                  className="h-16 w-16 rounded-xl object-cover shrink-0 border border-[var(--border-gold)]"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        isBucket1 ? "bg-purple-100 text-[var(--purple-dk)]" : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {isBucket1 ? <CreditCard className="h-3.5 w-3.5" /> : <Package className="h-3.5 w-3.5" />}
                      <span>{isBucket1 ? "Bucket 1 · Money" : "Bucket 2 · Drop Goods"}</span>
                    </span>
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      {need.fulfilledCount}/{need.total_sets_count} Done
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[var(--text)] leading-snug">
                    {need.name}
                  </h3>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{need.description}</p>
                  <div className="h-2 w-full rounded-full bg-[var(--cream-warm)] overflow-hidden">
                    <div
                      className="h-full bg-emerald-600 transition-all"
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>

                {/* Fractional Set Chips */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                    Select a Fractional Set:
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {need.sets.map((s) => {
                      const fulfilled = s.status === "FULFILLED";
                      const pledged = s.status === "PLEDGED";
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={fulfilled || pledged}
                          onClick={() => openSetModal(need, s)}
                          className={`tap-target w-full rounded-xl border px-3 py-2.5 text-left text-xs sm:text-sm font-medium flex items-center justify-between gap-2 transition ${
                            fulfilled
                              ? "bg-emerald-50 border-emerald-300 text-emerald-900 cursor-default"
                              : pledged
                              ? "bg-amber-50 border-amber-300 text-amber-900 cursor-default"
                              : "bg-white border-[var(--crimson)]/40 text-[var(--text)] hover:border-[var(--crimson)] hover:bg-red-50/40 cursor-pointer"
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            {fulfilled ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
                            ) : pledged ? (
                              <Clock className="h-4 w-4 text-amber-700 shrink-0" />
                            ) : (
                              <HandHeart className="h-4 w-4 text-[var(--crimson)] shrink-0" />
                            )}
                            <span className="truncate font-semibold">
                              Set {s.set_number} · {s.quantity_in_set} {need.unit_name}
                            </span>
                          </span>
                          <span className="shrink-0 font-bold">
                            {fulfilled ? (
                              <span className="text-emerald-800">
                                FULFILLED ✓ {s.pledge_donor_display ? `· ${s.pledge_donor_display}` : ""}
                              </span>
                            ) : pledged ? (
                              <span className="text-amber-900">
                                PLEDGED ({s.pledge_signup_id ?? "RESERVED"})
                              </span>
                            ) : isBucket1 ? (
                              <span className="rounded-full bg-[var(--crimson)] text-white px-2.5 py-1 text-xs">
                                Donate {formatUsdFromCents(s.equivalent_amount_cents)} →
                              </span>
                            ) : (
                              <span className="rounded-full bg-[var(--saffron)] text-white px-2.5 py-1 text-xs">
                                Sign Up · Get SST-ID →
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Modal for Bucket 1 Instant Funding OR Bucket 2 SST-XXXX Signup */}
      {selectedSet && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 overflow-y-auto"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[var(--cream)] border-2 border-[var(--gold-b)] p-6 shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--crimson)]">
                  {selectedSet.need.bucket_type === "BUCKET_1_MONEY"
                    ? "Bucket 1 · Instant Monetary Fulfillment"
                    : "Bucket 2 · Physical Goods Drop-off Signup"}
                </p>
                <h3 className="font-display text-xl font-bold text-[var(--text)] mt-0.5">
                  {selectedSet.need.name} — Set {selectedSet.set.set_number}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSet(null)}
                className="tap-target rounded-full bg-white border border-[var(--border-gold)] p-2"
                aria-label="Close Dialog"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {pledgeSuccess ? (
              <div className="rounded-xl bg-amber-50 border border-amber-300 p-5 text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 text-emerald-900 px-3 py-1 text-xs font-bold">
                  <CheckCircle2 className="h-4 w-4" /> Set Marked AMBER (PLEDGED)
                </div>
                <div className="text-sm text-[var(--text-muted)]">Your Unique Sevak Desk Signup ID:</div>
                <div className="font-display text-3xl font-bold tracking-wider text-[var(--crimson-dk)]">
                  {pledgeSuccess.signupId}
                </div>
                <img
                  src={pledgeSuccess.qrSvgDataUrl}
                  alt={`QR Code ${pledgeSuccess.signupId}`}
                  className="mx-auto h-40 w-40 rounded-xl border border-[var(--border-gold)] bg-white p-2"
                />
                <p className="text-sm text-[var(--text)]">
                  Please drop off <strong>{pledgeSuccess.quantityInSet} {pledgeSuccess.unitName}</strong> by{" "}
                  <strong>{pledgeSuccess.agreedDueDate}</strong> at 1507 W Hebron Pkwy, Carrollton, TX. Show{" "}
                  <strong>{pledgeSuccess.signupId}</strong> at the Sevak Desk to turn this card{" "}
                  <strong className="text-emerald-800">Green FULFILLED ✓</strong> and receive your IRS 501(c)(3) acknowledgment!
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedSet(null)}
                  className="tap-target w-full rounded-full bg-[var(--crimson)] text-white font-semibold py-2.5 text-sm"
                >
                  Done
                </button>
              </div>
            ) : fundSuccess ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-5 text-center space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 text-white px-3 py-1 text-xs font-bold">
                  <CheckCircle2 className="h-4 w-4" /> Set Marked GREEN · FULFILLED ✓
                </div>
                <h4 className="font-display text-2xl font-bold text-emerald-950">
                  Dhanyavaad! {formatUsdFromCents(fundSuccess.amountCents)} Received
                </h4>
                <p className="text-sm text-emerald-900">
                  Reference: <strong>{fundSuccess.donationRef}</strong> · 501(c)(3) Receipt:{" "}
                  <strong>{fundSuccess.receiptNumber}</strong>
                </p>
                {fundSuccess.patronUnlockedSlug && (
                  <Link
                    href={`/patrons/${fundSuccess.patronUnlockedSlug}`}
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-b)] text-[var(--night)] px-4 py-2 text-sm font-bold"
                  >
                    <Sparkles className="h-4 w-4" /> View Your Unlocked Patron Legacy Page →
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedSet(null)}
                  className="tap-target w-full rounded-full bg-emerald-800 text-white font-semibold py-2.5 text-sm"
                >
                  Return to Temple Needs
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitModal} className="space-y-3.5">
                {errorMsg && (
                  <div className="rounded-xl bg-red-100 border border-red-300 px-3 py-2 text-sm text-red-900">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Full Name / Family Name *</label>
                    <input
                      required
                      value={donorName}
                      onChange={(e) => setDonorName(e.target.value)}
                      placeholder="e.g., Sunita & Rajesh Verma"
                      className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Email (for Receipt / Reminder) *</label>
                    <input
                      required
                      type="email"
                      value={donorEmail}
                      onChange={(e) => setDonorEmail(e.target.value)}
                      placeholder="family@example.com"
                      className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>

                {selectedSet.need.bucket_type === "BUCKET_2_GOODS" ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold mb-1">Mobile Phone (SMS / WhatsApp) *</label>
                        <input
                          required
                          value={donorPhone}
                          onChange={(e) => setDonorPhone(e.target.value)}
                          placeholder="+1 (469) 555-0199"
                          className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">Committed Drop-off Due Date *</label>
                        <input
                          required
                          type="date"
                          value={dueDate}
                          onChange={(e) => setDueDate(e.target.value)}
                          className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Preferred Temple Drop-off Window</label>
                      <select
                        value={dropoffWindow}
                        onChange={(e) => setDropoffWindow(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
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
                    <label className="block text-xs font-semibold mb-1">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
                    >
                      <option value="STRIPE_CARD">Card / Apple Pay / Google Pay ({formatUsdFromCents(selectedSet.set.equivalent_amount_cents)})</option>
                      <option value="ZEFFY">0%-Fee Zeffy Checkout ({formatUsdFromCents(selectedSet.set.equivalent_amount_cents)})</option>
                      <option value="ZELLE">Zelle to donate@srishaktitemple.org</option>
                    </select>
                  </div>
                )}

                <label className="flex items-center gap-2 text-xs text-[var(--text-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="h-4 w-4 rounded"
                  />
                  <span>Keep our family name anonymous publicly (receipt & Sevak record remain in your name)</span>
                </label>

                <button
                  type="submit"
                  disabled={submitting}
                  className="tap-target w-full rounded-full bg-[var(--crimson)] text-white font-bold py-3 text-sm hover:bg-[var(--crimson-dk)] transition disabled:opacity-60 inline-flex items-center justify-center gap-2"
                >
                  <QrCode className="h-4 w-4" />
                  <span>
                    {submitting
                      ? "Processing..."
                      : selectedSet.need.bucket_type === "BUCKET_1_MONEY"
                      ? `Fulfill Need (${formatUsdFromCents(selectedSet.set.equivalent_amount_cents)}) & Turn Green`
                      : "Confirm Drop-off Set & Generate SST-ID + QR"}
                  </span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
