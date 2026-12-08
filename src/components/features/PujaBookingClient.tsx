"use client";

import React, { useState } from "react";
import { CheckCircle2, ScrollText } from "lucide-react";

interface Props {
  pujaSlug: string;
  pujaName: string;
  allowedModes: string[];
}

export function PujaBookingClient({ pujaSlug, pujaName, allowedModes }: Props) {
  const [locationMode, setLocationMode] = useState(allowedModes[0] ?? "AT_TEMPLE");
  const [requestedDate, setRequestedDate] = useState("2026-12-20T10:00");
  const [sankalpNames, setSankalpNames] = useState("");
  const [gotra, setGotra] = useState("");
  const [nakshatra, setNakshatra] = useState("");
  const [homeAddress, setHomeAddress] = useState("");
  const [specialNotes, setSpecialNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/pujas/book", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pujaSlug,
          locationMode,
          requestedStartAt: new Date(requestedDate).toISOString(),
          sankalpNames,
          gotra: gotra || null,
          nakshatra: nakshatra || null,
          homeAddress: locationMode === "AT_HOME" ? homeAddress : null,
          specialNotes: specialNotes || null,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message ?? "Booking request failed.");
      setBookingRef(json.booking.bookingRef);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed.");
    } finally {
      setBusy(false);
    }
  }

  if (bookingRef) {
    return (
      <div className="rounded-xl bg-emerald-50 border border-emerald-300 p-5 text-center space-y-2">
        <CheckCircle2 className="h-8 w-8 text-emerald-700 mx-auto" />
        <h3 className="font-display text-xl font-bold text-emerald-950">Puja Request Sent to Pt. Suresh Acharya</h3>
        <p className="text-sm text-emerald-900">
          Reference: <strong>{bookingRef}</strong> ({pujaName}). Panditji will confirm muhurtam via +1 (940) 344-1128.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-sacred p-5 space-y-3.5">
      <h3 className="font-display text-xl font-bold text-[var(--crimson-dk)] flex items-center gap-2">
        <ScrollText className="h-5 w-5" />
        <span>Request {pujaName} with Head Priest</span>
      </h3>
      {errorMsg && <div className="rounded-lg bg-red-100 px-3 py-2 text-xs text-red-900">{errorMsg}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1">Location Mode *</label>
          <select
            value={locationMode}
            onChange={(e) => setLocationMode(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
          >
            {allowedModes.map((m) => (
              <option key={m} value={m}>
                {m.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Preferred Date & Time (CT) *</label>
          <input
            required
            type="datetime-local"
            value={requestedDate}
            onChange={(e) => setRequestedDate(e.target.value)}
            className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          required
          value={sankalpNames}
          onChange={(e) => setSankalpNames(e.target.value)}
          placeholder="Sankalp Family Names *"
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <input
          value={gotra}
          onChange={(e) => setGotra(e.target.value)}
          placeholder="Gotra (optional)"
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
        <input
          value={nakshatra}
          onChange={(e) => setNakshatra(e.target.value)}
          placeholder="Janma Nakshatra (optional)"
          className="rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
      </div>

      {locationMode === "AT_HOME" && (
        <input
          required
          value={homeAddress}
          onChange={(e) => setHomeAddress(e.target.value)}
          placeholder="DFW Home Address for Priest Visit *"
          className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2.5 text-sm"
        />
      )}

      <textarea
        value={specialNotes}
        onChange={(e) => setSpecialNotes(e.target.value)}
        placeholder="Occasion details or phone number for Panditji callback..."
        rows={2}
        className="w-full rounded-xl border border-[var(--border-gold)] bg-white px-3 py-2 text-sm"
      />

      <button
        type="submit"
        disabled={busy}
        className="tap-target w-full rounded-full bg-[var(--crimson)] text-white font-bold py-3 text-sm"
      >
        {busy ? "Sending Request..." : "Submit Puja & Muhurtam Request"}
      </button>
    </form>
  );
}
