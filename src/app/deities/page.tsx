import React from "react";
import Link from "next/link";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getAllDeities } from "@/modules/worship-pujas/services/worship.service";

export const dynamic = "force-dynamic";

export default async function DeitiesDirectoryPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const deities = await getAllDeities(locale);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Sanatan Sanctum Architecture · Carrollton, TX
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          All 14 Sacred Shrines at Sri Shakti Temple
        </h1>
        <p className="text-sm text-[var(--text-muted)] max-w-3xl">
          Every shrine with authentic Mool Mantra in Devanagari & IAST, daily worship traditions, and festival schedule.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {deities.map((d) => (
          <Link
            key={d.id}
            href={`/deities/${d.slug}`}
            className="card-sacred overflow-hidden group hover:border-[var(--crimson)] transition flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={d.primary_image_url}
                  alt={d.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-4 space-y-2">
                <h2 className="font-display text-lg font-bold text-[var(--text)]">{d.name}</h2>
                <div className="font-devanagari text-sm font-semibold text-[var(--crimson-dk)]">
                  {d.mool_mantra_devanagari}
                </div>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{d.description}</p>
              </div>
            </div>
            <div className="px-4 pb-4 text-xs font-bold text-[var(--crimson)]">
              Darshan, Mantra & Sponsorship →
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
