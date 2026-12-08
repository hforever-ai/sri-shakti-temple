import React from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getPujasAndSamagri } from "@/modules/worship-pujas/services/worship.service";

export const dynamic = "force-dynamic";

export default async function PujaSamagriPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const { pujas, firstSamagri } = await getPujasAndSamagri(locale);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Temple Samagri Readiness
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold flex items-center gap-2">
          <ShoppingBag className="h-7 w-7 text-[var(--crimson)]" />
          <span>Puja Samagri Kits & Preparation Guide</span>
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Prepared kits can be picked up cleanly at the temple Sevak Desk before your scheduled puja or home Griha Pravesh.
        </p>
      </header>

      <div className="card-sacred p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold">Core Sanctum Kit Items</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {firstSamagri.map((s) => (
            <div key={s.id} className="rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-4">
              <div className="font-bold">{s.name}</div>
              <div className="text-xs text-[var(--text-muted)] mt-1">
                {s.quantity_label} · {s.in_puja_shop_kit ? "Included in Temple Ready Kit" : "Fresh produce / garland"}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {pujas.map((p) => (
          <Link key={p.id} href={`/pujas/${p.slug}`} className="card-sacred p-4 hover:border-[var(--crimson)]">
            <div className="font-bold">{p.name}</div>
            <div className="text-xs text-[var(--crimson)] mt-1">View Samagri & Request →</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
