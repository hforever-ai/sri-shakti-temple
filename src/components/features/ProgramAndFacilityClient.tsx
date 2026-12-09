"use client";

import React, { useState } from "react";
import type { FacilitySpace, TempleProgram } from "@/modules/worship-pujas/models/worship.model";

export function ProgramEnrollClient({ programs }: { programs: TempleProgram[] }) {
  const [programId, setProgramId] = useState(programs[0]?.id ?? "");
  const [participantName, setParticipantName] = useState("");
  const [ageGroup, setAgeGroup] = useState("Ages 5-10 (Bal-Vikas)");
  const [languageTrack, setLanguageTrack] = useState("Hindi & Sanskrit");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/programs/enroll", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ programId, participantName, ageGroup, languageTrack, contactEmail, contactPhone }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Unable to enroll.");
      setDone(true);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="bg-[#DCFCE7] border border-[#86EFAC] p-5 text-center">
        <p className="font-semibold text-[#14532D]">Gurukul / Wellness Registration Received ✓</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="sst-card sst-card-saffron p-6 space-y-4">
      <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
        Enroll in Gurukul, Yoga or Bal-Vikas
      </h3>
      {err && <div className="bg-red-100 border border-red-300 px-3 py-2 text-xs text-red-900">{err}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select value={programId} onChange={(e) => setProgramId(e.target.value)} className="sst-input">
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <input
          required
          value={participantName}
          onChange={(e) => setParticipantName(e.target.value)}
          placeholder="Student / Participant Name *"
          className="sst-input"
        />
        <select value={ageGroup} onChange={(e) => setAgeGroup(e.target.value)} className="sst-input">
          <option>Ages 5-10 (Bal-Vikas)</option>
          <option>Ages 11-16 (Youth)</option>
          <option>Adult (Yoga / Languages)</option>
          <option>Senior Citizen</option>
        </select>
        <select value={languageTrack} onChange={(e) => setLanguageTrack(e.target.value)} className="sst-input">
          <option>Hindi &amp; Sanskrit</option>
          <option>Gujarati / Marathi</option>
          <option>Telugu / Tamil</option>
          <option>Punjabi / Bengali</option>
          <option>Yoga / Dhyan (All)</option>
        </select>
        <input
          required
          type="email"
          value={contactEmail}
          onChange={(e) => setContactEmail(e.target.value)}
          placeholder="Parent / Contact Email *"
          className="sst-input"
        />
        <input
          required
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          placeholder="Mobile Phone *"
          className="sst-input"
        />
      </div>
      <button type="submit" disabled={busy} className="tap-target w-full btn-p">
        {busy ? "Enrolling..." : "Submit Free Program Enrollment →"}
      </button>
    </form>
  );
}

export function FacilityBookingClient({ spaces }: { spaces: FacilitySpace[] }) {
  const [spaceId, setSpaceId] = useState(spaces[0]?.id ?? "");
  const [eventTitle, setEventTitle] = useState("");
  const [startsAt, setStartsAt] = useState("2027-01-24T10:00");
  const [endsAt, setEndsAt] = useState("2027-01-24T15:00");
  const [expectedGuests, setExpectedGuests] = useState(120);
  const [contactName, setContactName] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr(null);
    try {
      const res = await fetch("/api/facilities/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          spaceId,
          eventTitle,
          startsAt: new Date(startsAt).toISOString(),
          endsAt: new Date(endsAt).toISOString(),
          expectedGuests,
          contactName,
          contactPhone,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Hall conflict or validation error.");
      setDone(true);
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Failed.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="bg-[#DCFCE7] border border-[#86EFAC] p-5 text-center">
        <p className="font-semibold text-[#14532D]">Temple Hall Availability Hold Created ✓</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="sst-card sst-card-gold p-6 space-y-4">
      <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
        Request Hall Reservation (Conflict-Protected)
      </h3>
      {err && <div className="bg-red-100 border border-red-300 px-3 py-2 text-xs text-red-900">{err}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select value={spaceId} onChange={(e) => setSpaceId(e.target.value)} className="sst-input">
          {spaces.map((sp) => (
            <option key={sp.id} value={sp.id}>
              {sp.name} (Up to {sp.max_capacity} Guests)
            </option>
          ))}
        </select>
        <input
          required
          value={eventTitle}
          onChange={(e) => setEventTitle(e.target.value)}
          placeholder="Occasion (e.g., Satyanarayan & Reception) *"
          className="sst-input"
        />
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
            Start Date &amp; Time (CT)
          </label>
          <input
            required
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            className="sst-input"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
            End Date &amp; Time (CT)
          </label>
          <input
            required
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
            className="sst-input"
          />
        </div>
        <input
          required
          type="number"
          min={5}
          max={800}
          value={expectedGuests}
          onChange={(e) => setExpectedGuests(Number(e.target.value))}
          placeholder="Expected Guests"
          className="sst-input"
        />
        <input
          required
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          placeholder="Family Lead Name *"
          className="sst-input"
        />
        <input
          required
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          placeholder="Mobile Phone *"
          className="sst-input sm:col-span-2"
        />
      </div>
      <button type="submit" disabled={busy} className="tap-target w-full btn-p">
        {busy ? "Checking PostgreSQL Exclusion Lock..." : "Check Availability & Hold Window →"}
      </button>
    </form>
  );
}
