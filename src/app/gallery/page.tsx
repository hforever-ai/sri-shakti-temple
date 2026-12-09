import React from "react";
import { getRequestLocaleAndProfile } from "@/lib/i18n";
import {
  getFullMediaGallery,
  getHomepageDarshanAndGallery,
} from "@/modules/worship-pujas/services/worship.service";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const { locale } = await getRequestLocaleAndProfile();
  const [items, darshan] = await Promise.all([
    getFullMediaGallery(locale),
    getHomepageDarshanAndGallery(locale),
  ]);

  return (
    <div>
      <section className="page-banner">
        <div className="ctr">
          <div className="sec-head">
            <p className="seyebrow">Shringar, Utsav &amp; Annadanam Archive</p>
            <h1 className="stitle">Daily Alankar &amp; Temple Gallery</h1>
            <span className="stitle-h">दैनिक श्रृंगार एवं उत्सव स्मृतियाँ</span>
            <div className="gbar" />
            {darshan.latestDarshan && (
              <p className="sbody">
                Latest Sanctum Highlight ({darshan.latestDarshan.darshan_date}):{" "}
                <strong>{darshan.latestDarshan.alankar_theme}</strong> · Yajman:{" "}
                {darshan.latestDarshan.yajman_name ?? "Temple Parivar"}
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="sst-section sst-bg-cream">
        <div className="ctr">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <figure key={item.id} className="sst-card sst-card-gold overflow-hidden flex flex-col">
                <div className="aspect-[4/3] overflow-hidden bg-[var(--night)]">
                  <img src={item.media_url} alt={item.caption} className="w-full h-full object-cover" />
                </div>
                <figcaption className="p-5 space-y-1.5">
                  <div className="text-xs font-semibold uppercase tracking-widest text-[var(--saffron)]">
                    {item.album_category.replace(/_/g, " ")}
                  </div>
                  <div className="text-sm font-semibold text-[var(--crimson-d)] leading-snug">{item.caption}</div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
