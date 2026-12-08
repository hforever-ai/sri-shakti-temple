"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Download, Globe, Type } from "lucide-react";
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
          className="inline-flex items-center gap-1 rounded-full bg-[var(--gold-b)] px-2.5 py-1 text-xs font-semibold text-[var(--night)] hover:bg-[var(--gold-pale)] transition"
          aria-label="Install Temple App"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">App</span>
        </button>
      )}

      <label className="inline-flex items-center gap-1 rounded-full border border-[var(--gold-b)]/40 bg-[#2E0909] px-2 py-1 text-xs text-[var(--gold-pale)]">
        <Globe className="h-3.5 w-3.5 text-[var(--gold-b)]" aria-hidden="true" />
        <select
          aria-label="Select Language"
          disabled={busy}
          value={locale}
          onChange={(e) => updatePreference({ locale: e.target.value as SupportedLocale })}
          className="bg-transparent text-xs font-medium text-[var(--cream)] focus:outline-none cursor-pointer"
        >
          {locales.map((loc) => (
            <option key={loc.code} value={loc.code} className="bg-[var(--night)] text-[var(--cream)]">
              {loc.native_label}
            </option>
          ))}
        </select>
      </label>

      <button
        type="button"
        disabled={busy}
        onClick={() => updatePreference({ readingProfile: nextProfile })}
        title={readingProfile === "elder-darshan" ? "Switch to Standard Text Size" : "Elder Darshan Large Print Mode"}
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
          readingProfile === "elder-darshan"
            ? "border-[var(--gold-b)] bg-[var(--gold-b)] text-[var(--night)]"
            : "border-[var(--gold-b)]/40 bg-[#2E0909] text-[var(--gold-pale)] hover:border-[var(--gold-b)]"
        }`}
      >
        <Type className="h-3.5 w-3.5" />
        <span>AA</span>
      </button>
    </div>
  );
}
