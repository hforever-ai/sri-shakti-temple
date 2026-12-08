import React from "react";
import Link from "next/link";
import { Clock, ScrollText } from "lucide-react";
import { formatUsdFromCents } from "@/lib/format";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getPujasAndSamagri } from "@/modules/worship-pujas/services/worship.service";

export const dynamic = "force-dynamic";

export default async function PujasCatalogPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const { pujas } = await getPujasAndSamagri(locale);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Vedic Sanskaras & Havans · Pt. Suresh Acharya (+1 940-344-1128)
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Pujas, Havans & Samskara Services
        </h1>
        <p className="text-sm text-[var(--text-muted)] max-w-3xl">
          Schedule in-temple Havans, Griha Pravesh home visits across DFW, Vahana Car Pujas, or live video sankalps.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {pujas.map((p) => (
          <Link
            key={p.id}
            href={`/pujas/${p.slug}`}
            className="card-sacred p-5 hover:border-[var(--crimson)] transition flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="rounded-full bg-[var(--cream-warm)] text-[var(--crimson-dk)] px-2.5 py-0.5">
                  {p.service_category.replace(/_/g, " ")}
                </span>
                <span className="text-[var(--crimson)]">{formatUsdFromCents(p.suggested_dakshina_cents)}</span>
              </div>
              <h2 className="font-display text-xl font-bold">{p.name}</h2>
              <p className="text-sm text-[var(--text-muted)]">{p.description}</p>
            </div>
            <div className="flex items-center justify-between text-xs font-semibold border-t border-[var(--border-gold)] pt-3">
              <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                <Clock className="h-3.5 w-3.5" /> {p.duration_minutes} mins
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--crimson)]">
                <ScrollText className="h-3.5 w-3.5" /> Samagri & Book →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
