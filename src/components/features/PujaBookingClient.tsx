"use client";

import React, { useState } from "react";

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
      <div className="bg-[#DCFCE7] border border-[#86EFAC] p-6 text-center space-y-2">
        <h3 className="font-display text-xl font-bold text-[#14532D]">
          Puja Request Sent to Pt. Suresh Acharya ✓
        </h3>
        <p className="text-sm text-[#14532D]">
          Reference: <strong>{bookingRef}</strong> ({pujaName}). Panditji will confirm muhurtam via +1 (940) 344-1128.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="sst-card sst-card-tri p-6 space-y-4">
      <h3 className="font-display text-xl font-bold text-[var(--crimson-d)]">
        Request {pujaName} with Head Priest
      </h3>
      {errorMsg && <div className="bg-red-100 border border-red-300 px-3 py-2 text-xs text-red-900">{errorMsg}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
            Location Mode *
          </label>
          <select value={locationMode} onChange={(e) => setLocationMode(e.target.value)} className="sst-input">
            {allowedModes.map((m) => (
              <option key={m} value={m}>
                {m.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--textm)] mb-1">
            Preferred Date &amp; Time (CT) *
          </label>
          <input
            required
            type="datetime-local"
            value={requestedDate}
            onChange={(e) => setRequestedDate(e.target.value)}
            className="sst-input"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <input
          required
          value={sankalpNames}
          onChange={(e) => setSankalpNames(e.target.value)}
          placeholder="Sankalp Family Names *"
          className="sst-input"
        />
        <input
          value={gotra}
          onChange={(e) => setGotra(e.target.value)}
          placeholder="Gotra (optional)"
          className="sst-input"
        />
        <input
          value={nakshatra}
          onChange={(e) => setNakshatra(e.target.value)}
          placeholder="Janma Nakshatra (optional)"
          className="sst-input"
        />
      </div>

      {locationMode === "AT_HOME" && (
        <input
          required
          value={homeAddress}
          onChange={(e) => setHomeAddress(e.target.value)}
          placeholder="DFW Home Address for Priest Visit *"
          className="sst-input"
        />
      )}

      <textarea
        value={specialNotes}
        onChange={(e) => setSpecialNotes(e.target.value)}
        placeholder="Occasion details or phone number for Panditji callback..."
        rows={2}
        className="sst-input"
      />

      <button type="submit" disabled={busy} className="tap-target w-full btn-p">
        {busy ? "Sending Request..." : "Submit Puja & Muhurtam Request →"}
      </button>
    </form>
  );
}
