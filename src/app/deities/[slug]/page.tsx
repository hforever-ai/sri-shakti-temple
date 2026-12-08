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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <div className="card-sacred overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="aspect-square md:aspect-auto overflow-hidden bg-[var(--night)]">
          <img src={deity.primary_image_url} alt={deity.name} className="w-full h-full object-cover" />
        </div>
        <div className="p-6 sm:p-8 flex flex-col justify-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--crimson)]">
            Shrine #{deity.sort_order} of 14
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold">{deity.name}</h1>
          <div className="rounded-xl bg-[var(--cream-warm)]/60 border border-[var(--border-gold)] p-4 space-y-1">
            <div className="text-xs font-bold uppercase text-[var(--text-muted)]">Mool Mantra</div>
            <div className="font-devanagari text-xl font-bold text-[var(--crimson-dk)]">
              {deity.mool_mantra_devanagari}
            </div>
            <div className="text-xs italic text-[var(--text-muted)]">{deity.mool_mantra_iast}</div>
          </div>
          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">{deity.description}</p>
          <div className="text-xs font-semibold text-[var(--text)]">
            Auspicious Seva Days:{" "}
            {deity.auspicious_weekdays.map((w) => WEEKDAY_NAMES[w] ?? "Daily").join(", ")}
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/sponsorships" className="rounded-full bg-[var(--crimson)] text-white px-5 py-2.5 text-xs font-bold">
              Sponsor Flower Shringar ($101)
            </Link>
            <Link href="/pujas" className="rounded-full border border-[var(--border-gold)] px-5 py-2.5 text-xs font-bold">
              Book Shrine Archana
            </Link>
          </div>
        </div>
      </div>

      {stotras.length > 0 && (
        <section className="card-sacred p-6 space-y-4">
          <h2 className="font-display text-2xl font-bold">Aarti & Stotras</h2>
          {stotras.map((s) => (
            <div key={s.id} className="space-y-2 border-t border-[var(--border-gold)] pt-3">
              <h3 className="font-bold text-lg text-[var(--crimson-dk)]">{s.title}</h3>
              <pre className="whitespace-pre-wrap font-devanagari text-base leading-loose bg-[var(--cream)] p-4 rounded-xl">
                {s.script_devanagari}
              </pre>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
