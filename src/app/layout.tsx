import type { Metadata, Viewport } from "next";
import { Mukta, Noto_Serif_Devanagari, Playfair_Display, Poppins } from "next/font/google";
import { getRequestLocaleAndProfile, getUiDictionary, isIndicLocale } from "@/lib/i18n";
import { getShellChromeData } from "@/modules/core-cms/services/core.service";
import { SiteShellChrome } from "@/components/shell/SiteShellChrome";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const notoDevanagari = Noto_Serif_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

const mukta = Mukta({
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mukta",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "Sri Shakti Temple | Carrollton, TX — Pray. Celebrate. Serve. Belong.",
  description:
    "Official digital sanctuary for Sri Shakti Temple (1507 W Hebron Pkwy, Carrollton, TX). Live Darshan, Two-Bucket Temple Needs, Daily Seva, Carrollton Panchang & Founding Patrons.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#1E0404",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, readingProfile } = await getRequestLocaleAndProfile();
  const dict = await getUiDictionary(locale);
  const chrome = await getShellChromeData(locale, dict);

  return (
    <html
      lang={locale}
      data-reading-profile={readingProfile}
      data-script={isIndicLocale(locale) ? "indic" : "latin"}
      className={`${playfair.variable} ${poppins.variable} ${notoDevanagari.variable} ${mukta.variable}`}
    >
      <body className="antialiased">
        <SiteShellChrome
          locale={locale}
          readingProfile={readingProfile}
          dict={dict}
          identity={chrome.identity}
          locales={chrome.locales}
          headerNav={chrome.headerNav}
          mobileNav={chrome.mobileNav}
          drawerNav={chrome.drawerNav}
          footerNav={chrome.footerNav}
          tickers={chrome.tickers}
          darshanStatus={chrome.darshanStatus}
        >
          {children}
        </SiteShellChrome>
      </body>
    </html>
  );
}
