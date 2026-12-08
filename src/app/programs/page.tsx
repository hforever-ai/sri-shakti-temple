import React from "react";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getCommunityPrograms } from "@/modules/worship-pujas/services/worship.service";
import { ProgramEnrollClient } from "@/components/features/ProgramAndFacilityClient";

export const dynamic = "force-dynamic";

export default async function ProgramsPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const programs = await getCommunityPrograms(locale);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Karyakram · Lifelong Heritage Learning & Wellness
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Gurukul Languages, Bal-Vikas, Daily Yoga & Health Clinics
        </h1>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {programs.map((prog) => (
          <article key={prog.id} className="card-sacred p-5 space-y-2">
            <div className="text-xs font-bold text-[var(--saffron)] uppercase">
              {prog.program_type.replace(/_/g, " ")}
            </div>
            <h2 className="font-display text-xl font-bold">{prog.name}</h2>
            <div className="text-xs font-semibold text-[var(--crimson-dk)]">{prog.schedule_summary}</div>
            {prog.instructor_name && (
              <div className="text-xs text-[var(--text-muted)]">Lead: {prog.instructor_name}</div>
            )}
            <p className="text-sm text-[var(--text-muted)] pt-1">{prog.description}</p>
          </article>
        ))}
      </div>

      <ProgramEnrollClient programs={programs} />
    </div>
  );
}
