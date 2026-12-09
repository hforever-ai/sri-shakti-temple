"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatUsdFromCents } from "@/lib/format";
import type {
  Bucket1DonationResult,
  DonationTierItem,
  FundItem,
} from "@/modules/giving-needs/models/giving.model";

interface Props {
  tiers: DonationTierItem[];
  funds: FundItem[];
  defaultFundSlug?: string;
  defaultAmountCents?: number;
  attributedPatronSlug?: string;
  enableSevaDatePicker?: boolean;
}

export function DonationCheckoutClient({
  tiers,
  funds,
  defaultFundSlug = "general-mandir",
  defaultAmountCents = 10800,
  attributedPatronSlug,
  enableSevaDatePicker = false,
}: Props) {
  const router = useRouter();
  const [amountDollars, setAmountDollars] = useState(String(defaultAmountCents / 100));
  const [fundSlug, setFundSlug] = useState(defaultFundSlug);
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [sankalpGotra, setSankalpGotra] = useState("");
  const [sevaType, setSevaType] = useState("DAILY_CHANDI_PATH");
  const [sevaDate, setSevaDate] = useState("2026-12-19");
  const [paymentMethod, setPaymentMethod] = useState("STRIPE_CARD");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<Bucket1DonationResult | null>(null);

  const quickTiers = tiers.filter((t) =>
    ["DAILY_SEVA_LADDER", "ANNUAL_MEMBERSHIP", "FOUNDING_PATRON"].includes(t.tier_group)
  );

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const amountCents = Math.round(Number(amountDollars) * 100);
      const res = await fetch("/api/donate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountCents,
          donorName,
          donorEmail,
          fundSlug,
          paymentMethod,
          sankalpForName: donorName,
          sankalpGotra: sankalpGotra || null,
          isAnonymous,
          sevaType: enableSevaDatePicker ? sevaType : null,
          sevaDate: enableSevaDatePicker ? sevaDate : null,
          attributedPatronSlug: attributedPatronSlug ?? null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Unable to complete contribution.");
      setResult(json.result as Bucket1DonationResult);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to submit donation.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="sst-card sst-card-tri p-6 sm:p-8 space-y-5">
      <div className="space-y-1 border-b border-[var(--sand)] pb-4">
        <h2 className="font-display text-2xl font-bold text-[var(--crimson-d)]">
          {enableSevaDatePicker ? "Sponsor a Sankalp Date & Seva" : "Sacred Offering & 501(c)(3) Checkout"}
        </h2>
        <p className="text-sm text-[var(--textm)]">
          Every cumulative gift of $1,000+ automatically unlocks your family’s Dedicated Founding Patron Legacy Page. Federal EIN 93-4027594.
        </p>
      </div>

      {result ? (
        <div className="bg-[#DCFCE7] border border-[#86EFAC] p-6 space-y-3 text-center">
          <div className="inline-block bg-[#166534] text-white px-3 py-1 text-xs font-semibold uppercase tracking-wider">
            Sacred Seva Recorded · IRS Receipt Issued ✓
          </div>
          <h3 className="font-display text-2xl font-bold text-[#14532D]">
            Dhanyavaad for offering {formatUsdFromCents(result.amountCents)}
          </h3>
          <p className="text-sm text-[#14532D]">
            Donation Ref: <strong>{result.donationRef}</strong> · 501(c)(3) Receipt:{" "}
            <strong>{result.receiptNumber}</strong>
          </p>
          {result.patronUnlockedSlug && (
            <div className="pt-2">
              <Link href={`/patrons/${result.patronUnlockedSlug}`} className="dd-cta">
                Open Your Dedicated Patron Legacy Page →
              </Link>
            </div>
          )}
          <div>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="text-xs font-semibold uppercase tracking-wider text-[#14532D] underline cursor-pointer"
            >
              Make Another Offering
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleDonate} className="space-y-5">
          {errorMsg && (
            <div className="bg-red-100 border border-red-300 px-3 py-2 text-sm text-red-900">{errorMsg}</div>
          )}

          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)] mb-2">
              Quick-Select Sacred Tiers
            </div>
            <div className="flex flex-wrap gap-2">
              {quickTiers.slice(0, 10).map((tier) => {
                const selected = Number(amountDollars) * 100 === tier.amount_cents;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setAmountDollars(String(tier.amount_cents / 100))}
                    className={`tap-target px-3.5 py-2 text-xs font-semibold border transition cursor-pointer ${
                      selected
                        ? "bg-[var(--crimson)] text-white border-[var(--crimson)]"
                        : "bg-[var(--cream)] text-[var(--crimson-d)] border-[var(--sand)] hover:border-[var(--crimson)]"
                    }`}
                  >
                    {formatUsdFromCents(tier.amount_cents)} · {tier.name.split("—")[0].split("(")[0].trim()}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                Offering Amount (USD) *
              </label>
              <input
                required
                type="number"
                min="1"
                step="1"
                value={amountDollars}
                onChange={(e) => setAmountDollars(e.target.value)}
                className="sst-input font-semibold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                Designated Temple Fund *
              </label>
              <select
                value={fundSlug}
                onChange={(e) => setFundSlug(e.target.value)}
                className="sst-input"
              >
                {funds.map((f) => (
                  <option key={f.id} value={f.slug}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {enableSevaDatePicker && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[var(--warm)] p-4 border border-[var(--sand)]">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                  Daily / Weekly Seva Type
                </label>
                <select value={sevaType} onChange={(e) => setSevaType(e.target.value)} className="sst-input">
                  <option value="DAILY_CHANDI_PATH">Daily Chandi Path Sankalp ($51)</option>
                  <option value="DAILY_FLOWER_SHRINGAR">All-Shrine Flower Shringar ($101)</option>
                  <option value="MONTHLY_AKHANDA_JYOTI">Monthly Akhanda Jyoti Ghee ($151)</option>
                  <option value="SUNDAY_ANNADANAM_FULL">Sunday Annadanam Yajman ($501)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                  Auspicious Sankalp Date
                </label>
                <input
                  type="date"
                  value={sevaDate}
                  onChange={(e) => setSevaDate(e.target.value)}
                  className="sst-input"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                Devotee / Family Name *
              </label>
              <input
                required
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder="e.g., Sharma Parivar"
                className="sst-input"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                Email (for IRS Receipt) *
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
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                Gotra (Optional for Sankalp)
              </label>
              <input
                value={sankalpGotra}
                onChange={(e) => setSankalpGotra(e.target.value)}
                placeholder="e.g., Bharadwaj"
                className="sst-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
                Payment Rail
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="sst-input"
              >
                <option value="STRIPE_CARD">Card / Apple Pay / Google Pay</option>
                <option value="ZEFFY">0%-Fee Zeffy Direct</option>
                <option value="ZELLE">Zelle · donate@srishaktitemple.org</option>
                <option value="CHECK">Check / DAF / Employer Match</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-xs text-[var(--textm)] pt-4 cursor-pointer">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="h-4 w-4"
              />
              <span>Donate Anonymously on Public Donor Rolls</span>
            </label>
          </div>

          <button type="submit" disabled={submitting} className="tap-target w-full btn-p">
            {submitting
              ? "Recording Sankalp..."
              : `Offer $${amountDollars || 0} with Instant 501(c)(3) Receipt →`}
          </button>
        </form>
      )}
    </div>
  );
}
