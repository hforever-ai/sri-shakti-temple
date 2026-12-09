"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { AartiStotra, LiveStreamState } from "@/modules/worship-pujas/models/worship.model";

interface Props {
  stream: LiveStreamState;
  stotras: AartiStotra[];
}

export function LiveDarshanInteractiveClient({ stream, stotras }: Props) {
  const router = useRouter();
  const [devoteeName, setDevoteeName] = useState("Sharma Family");
  const [city, setCity] = useState("Carrollton, TX");
  const [activeScript, setActiveScript] = useState<"DEVANAGARI" | "ROMAN">("DEVANAGARI");
  const [selectedStotraId, setSelectedStotraId] = useState(stotras[0]?.id ?? "");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const currentStotra = stotras.find((s) => s.id === selectedStotraId) ?? stotras[0];

  async function offerVirtual(type: "DIYA" | "BELL" | "FLOWER") {
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/live/offering", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          offeringType: type,
          devoteeDisplayName: devoteeName.trim() || "Devotee Parivar",
          city: city.trim() || "Carrollton, TX",
        }),
      });
      if (res.ok) {
        const label = type === "DIYA" ? "Akhanda Diya lit" : type === "BELL" ? "Sanctum Bell rung" : "Pushpanjali offered";
        setFeedback(`Jai Maa Shakti! ${label} in your family's name.`);
        router.refresh();
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sanctum Stage */}
        <div className="lg:col-span-8 border border-[var(--gold)] bg-[var(--night)] text-[var(--cream)] overflow-hidden">
          <div className="min-h-[280px] sm:min-h-0 sm:aspect-video w-full bg-black relative overflow-hidden">
            {stream.stream_mode === "LIVE_BROADCAST" ? (
              <iframe
                src={stream.embed_or_hls_url}
                title="Sri Shakti Temple Live Darshan"
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="absolute inset-0 w-full h-full">
                <img
                  src={stream.poster_image_url ?? "/assets/sacred/aarti_thali.jpg"}
                  alt="Garbha Griha Akhanda Jyoti Sanctum"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--night)] via-[var(--night)]/70 to-black/45 flex flex-col justify-between p-4 sm:p-6">
                  <div className="inline-flex items-center gap-2 self-start bg-black/75 border border-[var(--gold)]/60 px-3 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[var(--gold-p)]">
                    <span className="h-2 w-2 rounded-full bg-[var(--gold-b)] shrink-0" />
                    <span>Garbha Griha Akhanda Jyoti · Next Live Aarti 7:30 PM CT</span>
                  </div>
                  <div className="text-white space-y-1.5 max-w-xl">
                    <div className="font-display text-2xl sm:text-3xl font-bold text-[var(--gold-p)]">
                      Maa Tripura Sundari Sanctum Darshan
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--cream)]/95">
                      Offer a virtual diya, ring the brass mandir bell, or chant along with synchronized Aarti &amp; Hanuman Chalisa stotras below.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="p-5 flex flex-wrap items-center justify-between gap-4 bg-[var(--night)] border-t border-[var(--gold)]/30">
            <div>
              <span className="inline-block bg-[var(--crimson)] px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                {stream.stream_mode.replace(/_/g, " ")}
              </span>
              <p className="text-sm text-[var(--gold-p)] mt-1.5">
                Garbha Griha Darshan · 1507 W Hebron Pkwy, Carrollton, TX · Daily Aarti 9:30 AM &amp; 7:30 PM CT
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-display font-bold text-[var(--gold-b)]">
                {stream.totalOfferingsCount.toLocaleString("en-US")}
              </div>
              <div className="text-xs uppercase tracking-wider text-[var(--gold-p)]/75">Virtual Offerings Recorded</div>
            </div>
          </div>
        </div>

        {/* Virtual Aarti Offering Plaque */}
        <div className="lg:col-span-4 sst-card sst-card-gold p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--crimson-d)]">
              Offer Digital Aarti from Home
            </h2>
            <p className="text-sm text-[var(--textm)]">
              Light a virtual deepak, ring the mandir ghanta, or offer lotus pushpanjali to Maa Tripura Sundari.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                value={devoteeName}
                onChange={(e) => setDevoteeName(e.target.value)}
                aria-label="Devotee Name"
                placeholder="Your Name / Parivar"
                className="sst-input"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="City"
                placeholder="City, TX"
                className="sst-input"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => offerVirtual("DIYA")}
                className="tap-target border border-[var(--saffron)] bg-[var(--warm)] p-3 text-center text-xs font-semibold uppercase tracking-wide text-[var(--crimson-d)] hover:bg-[var(--saffron)] hover:text-white transition cursor-pointer"
              >
                🪔 Light Diya
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => offerVirtual("BELL")}
                className="tap-target border border-[var(--gold)] bg-[#FFFBEB] p-3 text-center text-xs font-semibold uppercase tracking-wide text-[var(--text)] hover:bg-[var(--gold-b)] transition cursor-pointer"
              >
                🔔 Ring Bell
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => offerVirtual("FLOWER")}
                className="tap-target border border-[var(--crimson)] bg-[#FEF2F2] p-3 text-center text-xs font-semibold uppercase tracking-wide text-[var(--crimson-d)] hover:bg-[var(--crimson)] hover:text-white transition cursor-pointer"
              >
                🪷 Flowers
              </button>
            </div>

            {feedback && (
              <div className="bg-[#DCFCE7] border border-[#86EFAC] px-3 py-2 text-xs font-semibold text-[#14532D]">
                {feedback}
              </div>
            )}
          </div>

          <div className="border-t border-[var(--sand)] pt-4 space-y-2">
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
              Recent Devotee Offerings
            </div>
            <ul className="divide-y divide-[var(--sand)] max-h-48 overflow-y-auto text-sm">
              {stream.recentOfferings.map((o) => (
                <li key={o.id} className="flex items-center justify-between py-2">
                  <span className="font-medium text-[var(--text)]">
                    {o.offering_type === "DIYA" ? "🪔" : o.offering_type === "BELL" ? "🔔" : "🪷"}{" "}
                    {o.devotee_display_name}
                  </span>
                  <span className="text-xs text-[var(--textm)]">{o.city ?? "TX"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Matte Sacred Sepia Aarti & Chalisa Lyrics Reader (ModernUI Knob 9 & 10) */}
      {currentStotra && (
        <section className="sst-card sst-card-tri p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sand)] pb-4">
            <div className="flex flex-wrap gap-2">
              {stotras.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedStotraId(s.id)}
                  className={`tap-target px-4 py-2 text-xs sm:text-sm font-semibold uppercase tracking-wider border transition cursor-pointer ${
                    s.id === currentStotra.id
                      ? "bg-[var(--crimson)] text-white border-[var(--crimson)]"
                      : "bg-white text-[var(--crimson-d)] border-[var(--sand)] hover:border-[var(--crimson)]"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <div className="inline-flex border border-[var(--sand)] bg-white">
              <button
                type="button"
                onClick={() => setActiveScript("DEVANAGARI")}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                  activeScript === "DEVANAGARI" ? "bg-[var(--night)] text-[var(--gold-p)]" : "text-[var(--textm)]"
                }`}
              >
                देवनागरी
              </button>
              <button
                type="button"
                onClick={() => setActiveScript("ROMAN")}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider cursor-pointer ${
                  activeScript === "ROMAN" ? "bg-[var(--night)] text-[var(--gold-p)]" : "text-[var(--textm)]"
                }`}
              >
                English IAST
              </button>
            </div>
          </div>

          <pre className="whitespace-pre-wrap sacred-sepia-verse">
            {activeScript === "DEVANAGARI" ? currentStotra.script_devanagari : currentStotra.script_roman}
          </pre>
        </section>
      )}
    </div>
  );
}
