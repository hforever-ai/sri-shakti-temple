import React from "react";
import Link from "next/link";
import { Award, Calendar, Receipt } from "lucide-react";
import { getCurrentSessionUser } from "@/lib/auth";
import { formatUsdFromCents } from "@/lib/format";
import { getDevoteePortalData } from "@/modules/admin-ops/services/admin.service";
import { StaffOrFamilyLoginForm } from "@/components/features/PortalLoginAndTithiClient";

export const dynamic = "force-dynamic";

export default async function DevoteePortalPage() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <StaffOrFamilyLoginForm heading="My Seva · Family Sankalp & Receipt Vault" />
        <p className="text-center text-xs text-[var(--text-muted)]">
          Sign in with your family account to view 501(c)(3) cash & in-kind receipts, family Tithis, and active SST-ID pledges.
        </p>
      </div>
    );
  }

  const portal = user.familyId ? await getDevoteePortalData(user.familyId) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="rounded-2xl border border-[var(--gold-b)] p-6 bg-[var(--night)] text-[var(--cream)] flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--gold-b)]">
            Devotee Parivar Portal
          </span>
          <h1 className="font-display text-3xl font-bold text-white">
            {portal?.familyDisplayName ?? user.fullName}
          </h1>
          {portal && (
            <p className="text-xs text-[var(--gold-pale)] mt-1">
              Gotra: {portal.gotra ?? "Set in profile"} · Nakshatra: {portal.nakshatra ?? "Optional"} · Lifetime Giving:{" "}
              <strong>{formatUsdFromCents(portal.lifetimeDonatedCents)}</strong>
            </p>
          )}
        </div>
        {portal?.patronSlug && (
          <Link
            href={`/patrons/${portal.patronSlug}`}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--gold-b)] text-[var(--night)] px-4 py-2 text-xs font-bold"
          >
            <Award className="h-4 w-4" /> My $1,000+ Patron Page →
          </Link>
        )}
      </header>

      {portal && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="card-sacred p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
              <Receipt className="h-5 w-5" />
              <span>501(c)(3) Cash & In-Kind Receipts</span>
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm">
              {portal.receipts.map((r) => (
                <li key={r.receipt_number} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-3 flex justify-between gap-2">
                  <div>
                    <div className="font-bold">{r.receipt_number}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {r.in_kind_items_description ?? `Tax Year ${r.tax_year} · ${r.receipt_kind}`}
                    </div>
                  </div>
                  <div className="font-bold text-emerald-800 shrink-0">
                    {r.gross_amount_cents !== null ? formatUsdFromCents(r.gross_amount_cents) : "In-Kind Ack"}
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="card-sacred p-6 space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <span>Saved Family Tithis & SST-ID Pledges</span>
            </h2>
            <ul className="space-y-2 text-xs sm:text-sm">
              {portal.tithis.map((t) => (
                <li key={t.id} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-3">
                  <div className="font-bold">{t.honoree_name} ({t.occasion_type})</div>
                  <div className="text-xs text-[var(--text-muted)]">
                    {t.hindu_month} {t.paksha} Tithi #{t.tithi_number} · Next: {t.next_gregorian_date ?? "Calculated annually"}
                  </div>
                </li>
              ))}
              {portal.pledges.map((pl) => (
                <li key={pl.signup_id} className="rounded-xl bg-amber-50 border border-amber-300 p-3 flex justify-between">
                  <span>
                    <strong>{pl.signup_id}</strong> · {pl.need_name} (Set {pl.set_number})
                  </span>
                  <span className="font-bold">{pl.pledge_status}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
}
