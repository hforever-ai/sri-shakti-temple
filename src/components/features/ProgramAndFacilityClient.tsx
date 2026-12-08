"use client";

import React, { useState } from "react";
import { BookOpen, Building2, CheckCircle2 } from "lucide-react";
import type { FacilitySpace, TempleProgram } from "@/modules/worship-pujas/models/worship.model";

export function ProgramEnrollClient({ programs }: { programs: TempleProgram[] }) {
  const [programId, setProgramId] = useState(programs[0]?.id ?? "");
  const [participantName, setParticipantName] = useState("");
  const [ageGroup, setAgeGroup] = useState("Ages 6-12 (Youth)");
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
      <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-5 text-center space-y-2">
        <CheckCircle2 className="h-7 w-7 text-emerald-700 mx-auto" />
        <p className="font-bold text-emerald-950">Gurukul / Wellness Registration Received!</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card-sacred p-6 space-y-3.5">
      <h3 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
        <BookOpen className="h-5 w-5" />
        <span>Enroll in Gurukul, Yoga or Bal-Vikas</span>
      </h3>
      {err && <div className="rounded-lg bg-red-100 px-3 py-2 text-xs text-red-900">{err}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={programId}
          onChange={(e) => setProgramId(e.target.value)}
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        >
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
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <select
          value={ageGroup}
          onChange={(e) => setAgeGroup(e.target.value)}
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        >
          <option>Ages 5-10 (Bal-Vikas)</option>
          <option>Ages 11-16 (Youth)</option>
          <option>Adult (Yoga / Languages)</option>
          <option>Senior Citizen</option>
        </select>
        <select
          value={languageTrack}
          onChange={(e) => setLanguageTrack(e.target.value)}
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        >
          <option>Hindi & Sanskrit</option>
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
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <input
          required
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          placeholder="Mobile Phone *"
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
      </div>
      <button type="submit" disabled={busy} className="tap-target w-full rounded-full bg-[var(--crimson)] text-white font-bold py-3 text-sm">
        {busy ? "Enrolling..." : "Submit Free Program Enrollment"}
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
      <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-5 text-center space-y-2">
        <CheckCircle2 className="h-7 w-7 text-emerald-700 mx-auto" />
        <p className="font-bold text-emerald-950">Temple Hall Availability Hold Created!</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="card-sacred p-6 space-y-3.5">
      <h3 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
        <Building2 className="h-5 w-5" />
        <span>Request Hall Reservation (Conflict-Protected)</span>
      </h3>
      {err && <div className="rounded-lg bg-red-100 px-3 py-2 text-xs text-red-900">{err}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <select
          value={spaceId}
          onChange={(e) => setSpaceId(e.target.value)}
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        >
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
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <div>
          <label className="block text-xs font-semibold mb-1">Start Date & Time (CT)</label>
          <input
            required
            type="datetime-local"
            value={startsAt}
            onChange={(e) => setStartsAt(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">End Date & Time (CT)</label>
          <input
            required
            type="datetime-local"
            value={endsAt}
            onChange={(e) => setEndsAt(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2 text-sm"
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
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <input
          required
          value={contactName}
          onChange={(e) => setContactName(e.target.value)}
          placeholder="Family Lead Name *"
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <input
          required
          value={contactPhone}
          onChange={(e) => setContactPhone(e.target.value)}
          placeholder="Mobile Phone *"
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm sm:col-span-2"
        />
      </div>
      <button type="submit" disabled={busy} className="tap-target w-full rounded-full bg-[var(--crimson)] text-white font-bold py-3 text-sm">
        {busy ? "Checking PostgreSQL Exclusion Lock..." : "Check Availability & Hold Window"}
      </button>
    </form>
  );
}
