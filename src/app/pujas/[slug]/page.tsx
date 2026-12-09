import React from "react";
import { notFound } from "next/navigation";
import { NotFoundError } from "@/lib/errors";
import { formatUsdFromCents } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getPujaDetail } from "@/modules/worship-pujas/services/worship.service";
import { PujaBookingClient } from "@/components/features/PujaBookingClient";

export const dynamic = "force-dynamic";

export default async function PujaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale } = await getRequestLocaleAndProfile();

  let data;
  try {
    data = await getPujaDetail(slug, locale);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }
  const { puja, samagri } = data;

  return (
    <div>
      <section className="page-banner">
        <div className="ctr flex flex-wrap items-end justify-between gap-4">
          <div className="sec-head">
            <p className="seyebrow">{puja.service_category.replace(/_/g, " ")} · Vedic Sanctum</p>
            <h1 className="stitle">{puja.name}</h1>
            <div className="gbar" />
            <p className="sbody">{puja.description}</p>
          </div>
          <div className="bg-white border border-[var(--sand)] border-t-4 border-t-[var(--crimson)] px-5 py-3">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--saffron)]">Suggested Seva</div>
            <div className="font-display text-2xl font-bold text-[var(--crimson-d)]">
              {formatUsdFromCents(puja.suggested_dakshina_cents)}
            </div>
            <div className="text-xs text-[var(--textm)]">
              ~{puja.duration_minutes} mins · {puja.location_modes.map((m) => m.replace("_", " ")).join(", ")}
            </div>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-8">
          <div className="ppt-box-single">
            <div className="ppt-box-head-single">
              <h3>Verified Puja Samagri Checklist</h3>
            </div>
            <table className="ppt-table-merged">
              <thead>
                <tr>
                  <th>Samagri Item</th>
                  <th>Quantity</th>
                  <th>Provided By</th>
                </tr>
              </thead>
              <tbody>
                {samagri.map((item) => (
                  <tr key={item.id}>
                    <td className="font-semibold text-[var(--crimson-d)]">{item.name}</td>
                    <td>{item.quantity_label}</td>
                    <td className="text-[var(--textm)]">
                      {item.provided_by_temple ? "Provided by Temple Sanctum" : "Family to bring fresh"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <PujaBookingClient
            pujaSlug={puja.slug}
            pujaName={puja.name}
            allowedModes={puja.location_modes}
          />
        </div>
      </section>
    </div>
  );
}
