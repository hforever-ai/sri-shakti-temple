import React from "react";
import { getRequestLocaleAndProfile, getUiDictionary, t } from "@/lib/i18n";
import { getTempleNeedsBoard } from "@/modules/giving-needs/services/giving.service";
import { TempleNeedsBoardClient } from "@/components/features/TempleNeedsBoardClient";

export const dynamic = "force-dynamic";

export default async function TempleNeedsPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const [dict, needs] = await Promise.all([getUiDictionary(locale), getTempleNeedsBoard(locale)]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Operational Seva · Two-Bucket System
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[var(--text)]">
          {t(dict, "nav.needs", "Temple Needs — Direct Funding & Fractional Drop-Offs")}
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] max-w-3xl">
          Serve in the way that fits your family best: fund a <strong>Bucket 1</strong> money-equivalent item instantly to turn it <strong className="text-emerald-800">Green FULFILLED ✓</strong>, or reserve an easy fractional <strong>Bucket 2</strong> physical goods set (such as 12 Handwash Soaps instead of 36) to get your <strong>SST-XXXX</strong> drop-off pass.
        </p>
      </header>

      <TempleNeedsBoardClient
        needs={needs}
        bucket1Heading={t(dict, "needs.bucket1_title", "Bucket 1 · Instant Money")}
        bucket2Heading={t(dict, "needs.bucket2_title", "Bucket 2 · Drop Goods (SST-ID)")}
      />
    </div>
  );
}
