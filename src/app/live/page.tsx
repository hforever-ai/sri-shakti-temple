import React from "react";
import { getRequestLocaleAndProfile, getUiDictionary, t } from "@/lib/i18n";
import { getLiveDarshanExperience } from "@/modules/worship-pujas/services/worship.service";
import { LiveDarshanInteractiveClient } from "@/components/features/LiveDarshanInteractiveClient";

export const dynamic = "force-dynamic";

export default async function LiveDarshanPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const [dict, live] = await Promise.all([
    getUiDictionary(locale),
    getLiveDarshanExperience(locale),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <header className="space-y-1 border-b border-[var(--border-gold)] pb-4">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Garbha Griha Broadcast & E-Aarti
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          {t(dict, "nav.live", "Live Darshan, Virtual Diya & Daily Aarti Lyrics")}
        </h1>
      </header>

      <LiveDarshanInteractiveClient stream={live.stream} stotras={live.stotras} />
    </div>
  );
}
