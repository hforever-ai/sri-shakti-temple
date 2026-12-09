import React from "react";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getCommunityPrograms } from "@/modules/worship-pujas/services/worship.service";
import { ProgramEnrollClient } from "@/components/features/ProgramAndFacilityClient";

export const dynamic = "force-dynamic";

export default async function ProgramsPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const programs = await getCommunityPrograms(locale);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Karyakram · Lifelong Heritage Learning &amp; Wellness</p>
            <h1 className="stitle">Gurukul Languages, Bal-Vikas, Daily Yoga &amp; Health Clinics</h1>
            <span className="stitle-h">गुरुकुल भाषाएँ, बाल-विकास एवं योग</span>
            <div className="gbar" />
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {programs.map((prog) => (
              <article key={prog.id} className="sst-card sst-card-saffron p-6 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                  {prog.program_type.replace(/_/g, " ")}
                </div>
                <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">{prog.name}</h2>
                <div className="text-xs font-semibold text-[var(--crimson)]">{prog.schedule_summary}</div>
                {prog.instructor_name && (
                  <div className="text-xs text-[var(--textm)]">Lead: {prog.instructor_name}</div>
                )}
                <p className="text-sm text-[var(--textm)] leading-relaxed pt-1">{prog.description}</p>
              </article>
            ))}
          </div>

          <ProgramEnrollClient programs={programs} />
        </div>
      </section>
    </div>
  );
}
