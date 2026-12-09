import React from "react";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getFacilityRentalSpaces } from "@/modules/worship-pujas/services/worship.service";
import { FacilityBookingClient } from "@/components/features/ProgramAndFacilityClient";

export const dynamic = "force-dynamic";

export default async function FacilitiesRentalPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const spaces = await getFacilityRentalSpaces(locale);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Temple Halls &amp; Community Campus</p>
            <h1 className="stitle">Sanctuary Halls, Annadanam Dining &amp; Facility Rentals</h1>
            <span className="stitle-h">विवाह मंडप, माता की चौकी एवं प्रसाद कक्ष</span>
            <div className="gbar" />
            <p className="sbody">
              Host sacred weddings, Mata Ki Chowki, Akhand Ramayan, Upanayanam, or family anniversaries at 1507 W Hebron Pkwy. Zero double-bookings guaranteed by PostgreSQL time-range exclusion locks.
            </p>
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {spaces.map((sp) => (
              <article key={sp.id} className="sst-card sst-card-saffron p-6 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                  Capacity: Up to {sp.max_capacity} Guests · {sp.sqft_approx ?? "Spacious"} sq.ft.
                </div>
                <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">{sp.name}</h2>
                <p className="text-sm text-[var(--textm)] leading-relaxed">{sp.description}</p>
              </article>
            ))}
          </div>

          <FacilityBookingClient spaces={spaces} />
        </div>
      </section>
    </div>
  );
}
