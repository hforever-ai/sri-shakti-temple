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
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Garbha Griha Broadcast &amp; E-Aarti</p>
            <h1 className="stitle">
              {t(dict, "nav.live", "Live Darshan, Virtual Diya & Daily Aarti Lyrics")}
            </h1>
            <span className="stitle-h">प्रत्यक्ष दर्शन, दीप अर्पण एवं दैनिक आरती</span>
            <div className="gbar" />
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr">
          <LiveDarshanInteractiveClient stream={live.stream} stotras={live.stotras} />
        </div>
      </section>
    </div>
  );
}
