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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
      <header className="space-y-2 border-b border-[var(--border-gold)] pb-5">
        <span className="text-xs font-bold uppercase tracking-widest text-[var(--crimson)]">
          Shringar, Utsav & Annadanam Archive
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">
          Daily Alankar & Temple Gallery
        </h1>
        {darshan.latestDarshan && (
          <p className="text-sm text-[var(--text-muted)]">
            Latest Sanctum Highlight ({darshan.latestDarshan.darshan_date}):{" "}
            <strong>{darshan.latestDarshan.alankar_theme}</strong> · Yajman:{" "}
            {darshan.latestDarshan.yajman_name ?? "Temple Parivar"}
          </p>
        )}
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {items.map((item) => (
          <figure key={item.id} className="card-sacred overflow-hidden flex flex-col">
            <div className="aspect-[4/3] overflow-hidden bg-[var(--night)]">
              <img src={item.media_url} alt={item.caption} className="w-full h-full object-cover" />
            </div>
            <figcaption className="p-4 space-y-1">
              <span className="inline-block rounded-full bg-[var(--cream-warm)] px-2.5 py-0.5 text-xs font-bold text-[var(--crimson-dk)]">
                {item.album_category.replace(/_/g, " ")}
              </span>
              <div className="text-sm font-semibold text-[var(--text)]">{item.caption}</div>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
