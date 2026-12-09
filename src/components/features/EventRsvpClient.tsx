"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { RsvpConfirmation } from "@/modules/calendar-panchang/models/calendar.model";

export function EventRsvpClient({ eventSlug }: { eventSlug: string }) {
  const router = useRouter();
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(0);
  const [seniorsCount, setSeniorsCount] = useState(0);
  const [wheelchairNeeded, setWheelchairNeeded] = useState(false);
  const [wantsVolunteer, setWantsVolunteer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [conf, setConf] = useState<RsvpConfirmation | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/events/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlug,
          guestName,
          guestEmail,
          guestPhone,
          adultsCount,
          childrenCount,
          seniorsCount,
          wheelchairNeeded,
          wantsVolunteer,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Unable to save RSVP.");
      setConf(json.confirmation as RsvpConfirmation);
      router.refresh();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed.");
    } finally {
      setBusy(false);
    }
  }

  if (conf) {
    return (
      <div className="bg-[#DCFCE7] border border-[#86EFAC] p-6 text-center space-y-2">
        <h3 className="font-display text-xl font-bold text-[#14532D]">
          RSVP Confirmed for {conf.totalGuests} Guests ✓
        </h3>
        <p className="text-sm text-[#14532D]">
          Show Check-In Pass <strong>{conf.checkinCode}</strong> at the Prasad &amp; Greeting Desk.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="sst-card sst-card-tri p-6 space-y-4">
      <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
        Family Prasad &amp; Seating RSVP
      </h3>
      {errorMsg && <div className="bg-red-100 border border-red-300 px-3 py-2 text-xs text-red-900">{errorMsg}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          required
          value={guestName}
          onChange={(e) => setGuestName(e.target.value)}
          placeholder="Family / Lead Name *"
          className="sst-input"
        />
        <input
          required
          type="email"
          value={guestEmail}
          onChange={(e) => setGuestEmail(e.target.value)}
          placeholder="Email *"
          className="sst-input"
        />
        <input
          required
          value={guestPhone}
          onChange={(e) => setGuestPhone(e.target.value)}
          placeholder="Mobile Phone *"
          className="sst-input"
        />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">Adults</label>
          <input
            type="number"
            min={1}
            max={20}
            value={adultsCount}
            onChange={(e) => setAdultsCount(Number(e.target.value))}
            className="sst-input"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">Children</label>
          <input
            type="number"
            min={0}
            max={20}
            value={childrenCount}
            onChange={(e) => setChildrenCount(Number(e.target.value))}
            className="sst-input"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
            Seniors (Chair Access)
          </label>
          <input
            type="number"
            min={0}
            max={20}
            value={seniorsCount}
            onChange={(e) => setSeniorsCount(Number(e.target.value))}
            className="sst-input"
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-5 text-xs text-[var(--textm)]">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={wheelchairNeeded} onChange={(e) => setWheelchairNeeded(e.target.checked)} />
          <span>Wheelchair Seating Needed</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={wantsVolunteer} onChange={(e) => setWantsVolunteer(e.target.checked)} />
          <span>Volunteer for Prasad / Shoe Desk Seva</span>
        </label>
      </div>
      <button type="submit" disabled={busy} className="tap-target w-full btn-p">
        {busy ? "Confirming..." : "Confirm Free Prasad & Event RSVP →"}
      </button>
    </form>
  );
}
