import React from "react";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import { getFacilityRentalSpaces } from "@/modules/worship-pujas/services/worship.service";
import { FacilityBookingClient } from "@/components/features/ProgramAndFacilityClient";

export const dynamic = "force-dynamic";

export default async function FacilitiesRentalPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const spaces = await getFacilityRentalSpaces(locale);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Temple Halls & Community Campus
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Sanctuary Halls, Annadanam Dining & Facility Rentals
        </h1>
        <p className="text-sm text-[var(--text-muted)] max-w-3xl">
          Host sacred weddings, Mata Ki Chowki, Akhand Ramayan, Upanayanam, or family anniversaries at 1507 W Hebron Pkwy. Zero double-bookings guaranteed by database range locks.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {spaces.map((sp) => (
          <article key={sp.id} className="card-sacred p-5 space-y-2">
            <div className="text-xs font-bold text-[var(--crimson)] uppercase">
              Capacity: Up to {sp.max_capacity} Guests · {sp.sqft_approx ?? "Spacious"} sq.ft.
            </div>
            <h2 className="font-display text-xl font-bold">{sp.name}</h2>
            <p className="text-sm text-[var(--text-muted)]">{sp.description}</p>
          </article>
        ))}
      </div>

      <FacilityBookingClient spaces={spaces} />
    </div>
  );
}
