import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { NotFoundError } from "@/lib/errors";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getDeityPageData } from "@/modules/worship-pujas/services/worship.service";

export const dynamic = "force-dynamic";

const WEEKDAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function DeityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { locale } = await getRequestLocaleAndProfile();

  let data;
  try {
    data = await getDeityPageData(slug, locale);
  } catch (err) {
    if (err instanceof NotFoundError) notFound();
    throw err;
  }
  const { deity, stotras } = data;

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Shrine #{deity.sort_order} of 14 · Sanctum Sanctorum</p>
            <h1 className="stitle">{deity.name}</h1>
            <div className="gbar" />
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-8">
          <div className="sst-card sst-card-tri overflow-hidden grid grid-cols-1 md:grid-cols-2">
            <div className="aspect-square md:aspect-auto overflow-hidden bg-[var(--night)]">
              <img src={deity.primary_image_url} alt={deity.name} className="w-full h-full object-cover" />
            </div>
            <div className="p-7 sm:p-8 flex flex-col justify-center space-y-5">
              <div className="sacred-sepia-verse space-y-1.5">
                <div className="text-xs font-sans font-semibold uppercase tracking-widest text-[var(--saffron)]">
                  Mool Mantra
                </div>
                <div className="text-xl font-bold text-[var(--crimson-d)]">{deity.mool_mantra_devanagari}</div>
                <div className="text-sm font-sans italic text-[var(--textm)]">{deity.mool_mantra_iast}</div>
              </div>
              <p className="text-base text-[var(--textm)] leading-relaxed">{deity.description}</p>
              <div className="text-sm font-semibold text-[var(--text)]">
                Auspicious Seva Days:{" "}
                {deity.auspicious_weekdays.map((w) => WEEKDAY_NAMES[w] ?? "Daily").join(", ")}
              </div>
              <div className="flex flex-wrap gap-3 pt-1">
                <Link href="/sponsorships" className="btn-p">
                  Sponsor Flower Shringar ($101)
                </Link>
                <Link href="/pujas" className="btn-o-dark">
                  Book Shrine Archana
                </Link>
              </div>
            </div>
          </div>

          {stotras.length > 0 && (
            <section className="sst-card p-6 sm:p-8 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[var(--crimson-d)]">Aarti &amp; Stotras</h2>
              {stotras.map((s) => (
                <div key={s.id} className="space-y-3 border-t border-[var(--sand)] pt-4">
                  <h3 className="font-display text-lg font-bold text-[var(--crimson-d)]">{s.title}</h3>
                  <pre className="whitespace-pre-wrap sacred-sepia-verse">{s.script_devanagari}</pre>
                </div>
              ))}
            </section>
          )}
        </div>
      </section>
    </div>
  );
}
