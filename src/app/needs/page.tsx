import React from "react";
import { getRequestLocaleAndProfile, getUiDictionary, t } from "@/lib/i18n";
import { getTempleNeedsBoard } from "@/modules/giving-needs/services/giving.service";
import { TempleNeedsBoardClient } from "@/components/features/TempleNeedsBoardClient";

export const dynamic = "force-dynamic";

export default async function TempleNeedsPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const [dict, needs] = await Promise.all([getUiDictionary(locale), getTempleNeedsBoard(locale)]);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Operational Seva · Two-Bucket System</p>
            <h1 className="stitle">
              {t(dict, "nav.needs", "Temple Needs — Direct Funding & Fractional Drop-Offs")}
            </h1>
            <span className="stitle-h">मंदिर आवश्यकताएँ — दो सरल सेवा विकल्प</span>
            <div className="gbar" />
            <p className="sbody">
              Serve in the way that fits your family best: fund a <strong>Bucket 1</strong> monetary item instantly to mark it{" "}
              <strong className="text-[#14532D]">Green FULFILLED ✓</strong>, or claim an approachable fractional{" "}
              <strong>Bucket 2</strong> physical goods set (such as 12 Handwash Soaps instead of 36) to receive your{" "}
              <strong>SST-XXXX</strong> drop-off pass.
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr">
          <TempleNeedsBoardClient
            needs={needs}
            bucket1Heading={t(dict, "needs.bucket1_title", "Bucket 1 · Instant Money")}
            bucket2Heading={t(dict, "needs.bucket2_title", "Bucket 2 · Drop Goods (SST-ID)")}
          />
        </div>
      </section>
    </div>
  );
}
