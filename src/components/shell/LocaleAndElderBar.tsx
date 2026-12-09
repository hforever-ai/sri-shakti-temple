"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ReadingProfile, SupportedLocale } from "@/lib/i18n";
import type { LocaleOption } from "@/modules/core-cms/models/core.model";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface Props {
  locale: SupportedLocale;
  readingProfile: ReadingProfile;
  locales: LocaleOption[];
}

export function LocaleAndElderBar({ locale, readingProfile, locales }: Props) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  async function updatePreference(payload: { locale?: SupportedLocale; readingProfile?: ReadingProfile }) {
    setBusy(true);
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleInstallPwa() {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  const nextProfile: ReadingProfile = readingProfile === "elder-darshan" ? "standard" : "elder-darshan";

  return (
    <div className="flex items-center gap-2 shrink-0">
      {installPrompt && (
        <button
          type="button"
          onClick={handleInstallPwa}
          className="px-2.5 py-1 text-xs font-semibold uppercase tracking-wider bg-[var(--gold-b)] text-[var(--night)] cursor-pointer"
          aria-label="Install Temple App"
        >
          Install App
        </button>
      )}

      <select
        aria-label="Select Language"
        disabled={busy}
        value={locale}
        onChange={(e) => updatePreference({ locale: e.target.value as SupportedLocale })}
        className="lang-btn"
      >
        {locales.map((loc) => (
          <option key={loc.code} value={loc.code} className="bg-[var(--night)] text-[var(--cream)]">
            {loc.native_label}
          </option>
        ))}
      </select>

      <button
        type="button"
        disabled={busy}
        onClick={() => updatePreference({ readingProfile: nextProfile })}
        title={readingProfile === "elder-darshan" ? "Switch to Standard Text Size" : "Elder Darshan Large Print Mode"}
        className={`lang-btn ${
          readingProfile === "elder-darshan"
            ? "!bg-[var(--gold-b)] !text-[var(--night)] font-semibold"
            : ""
        }`}
      >
        अ / AA
      </button>
    </div>
  );
}
