"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Flame, Flower2, Sparkles } from "lucide-react";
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Video / Akhanda Jyoti Stage */}
        <div className="lg:col-span-2 rounded-2xl border border-[var(--gold-b)] shadow-sm overflow-hidden bg-[var(--night)] text-[var(--cream)]">
          <div className="aspect-video w-full bg-black relative overflow-hidden">
            {stream.stream_mode === "LIVE_BROADCAST" ? (
              <iframe
                src={stream.embed_or_hls_url}
                title="Sri Shakti Temple Live Darshan"
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="relative w-full h-full">
                <img
                  src={stream.poster_image_url ?? "/assets/sacred/aarti_thali.jpg"}
                  alt="Garbha Griha Akhanda Jyoti Sanctum"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[var(--night)] via-transparent to-black/30 flex flex-col justify-between p-5">
                  <div className="inline-flex items-center gap-2 self-start rounded-full bg-black/60 border border-[var(--gold-b)]/50 px-3.5 py-1.5 text-xs font-semibold text-[var(--gold-pale)]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--gold-b)] animate-pulse" />
                    <span>Garbha Griha Akhanda Jyoti · Next Live Aarti 7:30 PM CT</span>
                  </div>
                  <div className="text-white space-y-1 max-w-xl">
                    <div className="font-display text-2xl font-bold text-[var(--gold-pale)]">
                      Maa Tripura Sundari Sanctum Darshan
                    </div>
                    <p className="text-xs sm:text-sm text-[var(--cream)]/90">
                      Offer a virtual diya, ring the bell, or chant along with the synchronized Aarti &amp; Hanuman Chalisa lyrics below.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 bg-[var(--night)]">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--crimson)] px-3 py-1 text-xs font-bold text-white">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                {stream.stream_mode.replace(/_/g, " ")}
              </span>
              <p className="text-sm text-[var(--gold-pale)] mt-1">
                Garbha Griha Darshan · 1507 W Hebron Pkwy, Carrollton, TX · Daily Aarti 9:30 AM & 7:30 PM CT
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-display font-bold text-[var(--gold-b)]">
                {stream.totalOfferingsCount.toLocaleString("en-US")}
              </div>
              <div className="text-xs text-[var(--cream)]/80">Online Virtual Offerings</div>
            </div>
          </div>
        </div>

        {/* Virtual Aarti Interaction Panel */}
        <div className="card-sacred p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h2 className="font-display text-xl font-bold text-[var(--crimson-dk)]">
              Offer Digital Aarti from Home
            </h2>
            <p className="text-sm text-[var(--text-muted)]">
              Light a virtual deepak, ring the brass mandir ghanta, or offer lotus pushpanjali to Maa Tripura Sundari.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <input
                value={devoteeName}
                onChange={(e) => setDevoteeName(e.target.value)}
                aria-label="Devotee Name"
                placeholder="Your Name / Parivar"
                className="rounded-xl border border-[var(--border-gold)] bg-[var(--cream)] px-3 py-2 text-sm"
              />
              <input
                value={city}
                onChange={(e) => setCity(e.target.value)}
                aria-label="City"
                placeholder="City, TX"
                className="rounded-xl border border-[var(--border-gold)] bg-[var(--cream)] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1">
              <button
                type="button"
                disabled={busy}
                onClick={() => offerVirtual("DIYA")}
                className="tap-target rounded-xl border border-[var(--saffron)] bg-amber-50 p-3 flex flex-col items-center gap-1 text-xs font-bold text-[var(--crimson-dk)] hover:bg-[var(--saffron)] hover:text-white transition"
              >
                <Flame className="h-5 w-5" />
                <span>Light Diya</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => offerVirtual("BELL")}
                className="tap-target rounded-xl border border-[var(--gold-b)] bg-yellow-50 p-3 flex flex-col items-center gap-1 text-xs font-bold text-[var(--night)] hover:bg-[var(--gold-b)] transition"
              >
                <Bell className="h-5 w-5" />
                <span>Ring Bell</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => offerVirtual("FLOWER")}
                className="tap-target rounded-xl border border-[var(--crimson)]/40 bg-red-50 p-3 flex flex-col items-center gap-1 text-xs font-bold text-[var(--crimson)] hover:bg-[var(--crimson)] hover:text-white transition"
              >
                <Flower2 className="h-5 w-5" />
                <span>Pushpanjali</span>
              </button>
            </div>

            {feedback && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-300 px-3 py-2 text-xs font-semibold text-emerald-900 flex items-center gap-1.5">
                <Sparkles className="h-4 w-4" />
                <span>{feedback}</span>
              </div>
            )}
          </div>

          <div className="border-t border-[var(--border-gold)] pt-3 space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Recent Devotee Offerings
            </div>
            <ul className="space-y-1.5 max-h-40 overflow-y-auto text-xs">
              {stream.recentOfferings.map((o) => (
                <li key={o.id} className="flex items-center justify-between rounded-lg bg-[var(--cream)] px-2.5 py-1.5">
                  <span className="font-semibold text-[var(--text)]">
                    {o.offering_type === "DIYA" ? "🪔" : o.offering_type === "BELL" ? "🔔" : "🪷"} {o.devotee_display_name}
                  </span>
                  <span className="text-[var(--text-muted)]">{o.city ?? "TX"}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Synchronized Aarti & Chalisa Lyrics Box */}
      {currentStotra && (
        <section className="card-sacred p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {stotras.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedStotraId(s.id)}
                  className={`tap-target rounded-full px-4 py-2 text-xs sm:text-sm font-semibold border transition ${
                    s.id === currentStotra.id
                      ? "bg-[var(--crimson)] text-white border-[var(--crimson)]"
                      : "bg-white text-[var(--text)] border-[var(--border-gold)]"
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>

            <div className="inline-flex rounded-full border border-[var(--border-gold)] bg-white p-1">
              <button
                type="button"
                onClick={() => setActiveScript("DEVANAGARI")}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  activeScript === "DEVANAGARI" ? "bg-[var(--night)] text-white" : "text-[var(--text-muted)]"
                }`}
              >
                देवनागरी
              </button>
              <button
                type="button"
                onClick={() => setActiveScript("ROMAN")}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  activeScript === "ROMAN" ? "bg-[var(--night)] text-white" : "text-[var(--text-muted)]"
                }`}
              >
                English Transliteration
              </button>
            </div>
          </div>

          <pre className="whitespace-pre-wrap rounded-xl bg-[var(--cream)] border border-[var(--border-gold)] p-5 text-base sm:text-lg leading-loose font-devanagari text-[var(--text)]">
            {activeScript === "DEVANAGARI" ? currentStotra.script_devanagari : currentStotra.script_roman}
          </pre>
        </section>
      )}
    </div>
  );
}
