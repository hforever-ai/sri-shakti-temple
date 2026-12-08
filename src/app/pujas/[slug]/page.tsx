import React from "react";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="card-sacred p-6 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[var(--crimson)] text-white px-3 py-1 text-xs font-bold">
            {puja.service_category.replace(/_/g, " ")}
          </span>
          <span className="font-display text-2xl font-bold text-[var(--crimson-dk)]">
            Suggested Dakshina: {formatUsdFromCents(puja.suggested_dakshina_cents)}
          </span>
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">{puja.name}</h1>
        <p className="text-base text-[var(--text-muted)]">{puja.description}</p>
        <div className="text-xs font-semibold text-[var(--text)]">
          Duration: ~{puja.duration_minutes} minutes · Modes: {puja.location_modes.map((m) => m.replace("_", " ")).join(", ")}
        </div>
      </div>

      <section className="card-sacred p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-[var(--crimson-dk)]">
          Verified Puja Samagri Checklist
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {samagri.map((item) => (
            <div key={item.id} className="flex items-start gap-2.5 rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-3 text-sm">
              <CheckCircle2 className="h-4 w-4 text-emerald-700 mt-0.5 shrink-0" />
              <div>
                <div className="font-semibold">{item.name}</div>
                <div className="text-xs text-[var(--text-muted)]">
                  {item.quantity_label} · {item.provided_by_temple ? "Provided by Temple Sanctum" : "Family to bring fresh"}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <PujaBookingClient
        pujaSlug={puja.slug}
        pujaName={puja.name}
        allowedModes={puja.location_modes}
      />
    </div>
  );
}
