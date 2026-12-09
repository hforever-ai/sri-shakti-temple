"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReadingProfile, SupportedLocale } from "@/lib/i18n";
import type {
  DarshanStatus,
  LocaleOption,
  NavigationItem,
  TempleIdentitySetting,
  TickerItem,
} from "@/modules/core-cms/models/core.model";
import { LocaleAndElderBar } from "./LocaleAndElderBar";

interface Props {
  children: React.ReactNode;
  locale: SupportedLocale;
  readingProfile: ReadingProfile;
  dict: Record<string, string>;
  identity: TempleIdentitySetting;
  locales: LocaleOption[];
  headerNav: NavigationItem[];
  mobileNav: NavigationItem[];
  drawerNav: NavigationItem[];
  footerNav: NavigationItem[];
  tickers: TickerItem[];
  darshanStatus: DarshanStatus;
}

const ROUTE_LABEL_KEYS: Record<string, string> = {
  "/": "nav.home",
  "/live": "nav.live",
  "/needs": "nav.needs",
  "/sponsorships": "nav.sponsorships",
  "/calendar": "nav.calendar",
  "/deities": "nav.deities",
  "/pujas": "nav.pujas",
  "/patrons": "nav.patrons",
  "/donate": "nav.donate",
  "/portal": "nav.portal",
  "/puja-samagri": "Puja Samagri",
  "/facilities-rental": "Hall Rentals",
  "/programs": "Gurukul & Yoga",
  "/gallery": "Alankar Gallery",
  "/governance": "Trust & 501(c)(3)",
  "/about": "About & Visit",
  "/admin": "Sevak Admin",
};

export function SiteShellChrome({
  children,
  locale,
  readingProfile,
  dict,
  identity,
  locales,
  headerNav,
  mobileNav,
  drawerNav,
  footerNav,
  tickers,
  darshanStatus,
}: Props) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const labelFor = (path: string) => {
    const keyOrLabel = ROUTE_LABEL_KEYS[path];
    if (!keyOrLabel) return path;
    return dict[keyOrLabel] ?? keyOrLabel;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--cream)] text-[var(--text)]">
      {/* Pulse Ticker Strip */}
      <div className="sst-pulse-bar">
        <div className="ctr py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0 flex-1 sm:flex-initial text-xs">
            <span
              className={`inline-block h-2 w-2 rounded-full shrink-0 ${
                darshanStatus.isOpenNow ? "bg-emerald-400" : "bg-[var(--saffron-l)]"
              }`}
              aria-hidden="true"
            />
            <span className="truncate font-semibold text-[var(--gold-p)] tracking-wide uppercase">
              {darshanStatus.statusLabel}
            </span>
            <span className="hidden md:inline shrink-0 text-[var(--gold-p)]/75">
              · {darshanStatus.nextTransitionLabel}
            </span>
          </div>

          <div className="sst-ticker-wrap overflow-hidden flex-1 mx-2 hidden sm:block">
            <div className="sst-ticker-track gap-8 text-xs">
              {[...tickers, ...tickers].map((item, idx) => (
                <Link
                  key={`${item.id}-${idx}`}
                  href={item.link_path}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-[var(--gold-p)]/90 hover:text-[var(--gold-b)] transition"
                >
                  <span className="px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider bg-[var(--crimson)] text-white">
                    {item.badge_type.replace("_", " ")}
                  </span>
                  <span>{item.text}</span>
                </Link>
              ))}
            </div>
          </div>

          <LocaleAndElderBar locale={locale} readingProfile={readingProfile} locales={locales} />
        </div>
      </div>

      {/* Primary Dark Maroon Navbar (1:1 srishaktitemple.org) */}
      <header className="sst-topnav">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-full flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink no-underline">
            <img
              src="/assets/temple/om-logo.png"
              alt="Om — Sri Shakti Temple"
              width={40}
              height={40}
              className="nav-om shrink-0"
            />
            <div className="nav-brand min-w-0">
              {identity.name_hi}
              <span className="truncate">{dict["brand.temple_name"] ?? identity.name} · Carrollton TX</span>
            </div>
          </Link>

          <nav aria-label="Primary Navigation" className="navlinks hidden lg:flex items-center gap-5">
            {headerNav.map((item) => {
              const active = pathname === item.route_path || (item.route_path !== "/" && pathname.startsWith(item.route_path));
              const isDonate = item.route_path === "/donate";
              return (
                <Link
                  key={item.id}
                  href={item.route_path}
                  className={isDonate ? "nav-donate" : active ? "is-active" : ""}
                >
                  {isDonate ? `🙏 ${labelFor(item.route_path)}` : labelFor(item.route_path)}
                </Link>
              );
            })}
            <Link
              href="/portal"
              className={pathname.startsWith("/portal") ? "is-active" : ""}
            >
              {labelFor("/portal")}
            </Link>
          </nav>

          <div className="flex items-center gap-2 shrink-0 lg:hidden">
            <Link href="/donate" className="nav-donate hidden sm:inline-flex text-xs">
              Donate
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Full Menu"
              className="tap-target inline-flex flex-col items-center justify-center gap-1.5 border border-[var(--gold-b)]/40 px-2.5 py-2 text-[var(--gold-p)] cursor-pointer"
            >
              <span className="block w-5 h-0.5 bg-[var(--gold-p)]" />
              <span className="block w-5 h-0.5 bg-[var(--gold-p)]" />
              <span className="block w-5 h-0.5 bg-[var(--gold-p)]" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 pb-20 lg:pb-0">{children}</main>

      {/* Temple Footer (1:1 srishaktitemple.org) */}
      <footer className="sst-footer pb-24 lg:pb-10">
        <div className="ctr">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-[var(--gold)]/15">
            <div className="md:col-span-6 space-y-3">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/temple/om-logo.png"
                  alt="Sri Shakti Temple"
                  width={52}
                  height={52}
                  className="f-om"
                />
                <div>
                  <div className="f-name">{identity.name_hi}</div>
                  <div className="f-sub">{identity.name} · Carrollton, TX</div>
                </div>
              </div>
              <p className="text-sm text-[var(--gold-p)]/75 leading-relaxed">
                {identity.address} · {identity.tax_status} (EIN: {identity.ein}). A sanctuary for Sanatan Dharma, Nitya Chandi Path, Vedic Gurukul &amp; selfless Annadanam in North Texas.
              </p>
              <div className="f-timings space-y-1">
                <h4 className="text-xs font-semibold uppercase tracking-widest text-[var(--gold-b)]">
                  Temple Darshan &amp; Priest Helpline
                </h4>
                <p className="text-sm text-[var(--gold-p)]/85">
                  Today: {darshanStatus.todayScheduleSummary} CT · Evening Aarti {darshanStatus.eveningAartiTime}
                </p>
                <p className="text-sm text-[var(--gold-p)]/85">
                  Head Priest (Pt. Suresh Acharya):{" "}
                  <a href={`tel:${identity.phone.replace(/[^+\d]/g, "")}`} className="underline text-[var(--gold-b)]">
                    {identity.phone}
                  </a>
                </p>
              </div>
            </div>

            <div className="md:col-span-3">
              <h3 className="f-head">Sacred Portals</h3>
              <ul className="space-y-2.5 text-sm text-[var(--gold-p)]/75">
                <li><Link href="/live" className="hover:text-[var(--gold-b)]">Live Darshan &amp; E-Aarti</Link></li>
                <li><Link href="/needs" className="hover:text-[var(--gold-b)]">Two-Bucket Temple Needs</Link></li>
                <li><Link href="/sponsorships" className="hover:text-[var(--gold-b)]">Yajman &amp; Dollar-a-Day Seva</Link></li>
                <li><Link href="/patrons" className="hover:text-[var(--gold-b)]">$1,000+ Founding Patrons</Link></li>
                <li><Link href="/calendar" className="hover:text-[var(--gold-b)]">2026–2027 Carrollton Panchang</Link></li>
              </ul>
            </div>

            <div className="md:col-span-3">
              <h3 className="f-head">Services &amp; Governance</h3>
              <ul className="space-y-2.5 text-sm text-[var(--gold-p)]/75">
                {footerNav.map((item) => (
                  <li key={item.id}>
                    <Link href={item.route_path} className="hover:text-[var(--gold-b)]">
                      {labelFor(item.route_path)}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[var(--gold-p)]/50">
            <span>© {new Date().getFullYear()} {identity.name} · 1507 W Hebron Pkwy, Carrollton, TX 75010</span>
            <span>IRS 501(c)(3) Non-Profit · EIN {identity.ein} · {identity.tagline}</span>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-[rgba(30,4,4,0.98)] border-t border-[var(--gold)]/30 pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-14">
          {mobileNav.slice(0, 4).map((item) => {
            const active = pathname === item.route_path;
            return (
              <Link
                key={item.id}
                href={item.route_path}
                className={`flex items-center justify-center px-1 text-center text-xs uppercase tracking-wider font-medium border-t-2 ${
                  active
                    ? "border-[var(--gold-b)] text-[var(--gold-b)] font-semibold"
                    : "border-transparent text-[var(--gold-p)]/75"
                }`}
              >
                <span>{labelFor(item.route_path)}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex items-center justify-center text-xs uppercase tracking-wider font-medium text-[var(--gold-p)]/85 border-t-2 border-transparent cursor-pointer"
          >
            Menu
          </button>
        </div>
      </nav>

      {/* Architectural Drawer Menu */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-[var(--night)] text-[var(--gold-p)] border border-[var(--gold)]/40 border-t-4 border-t-[var(--crimson)] p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--gold)]/20 pb-3 mb-4">
              <div>
                <div className="font-devanagari text-lg font-bold text-white">{identity.name_hi}</div>
                <div className="text-xs uppercase tracking-widest text-[var(--gold-b)]">{identity.name} Directory</div>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="tap-target border border-[var(--gold)]/40 px-3 py-1.5 text-sm font-semibold text-[var(--gold-b)] cursor-pointer"
                aria-label="Close Menu"
              >
                ✕ Close
              </button>
            </div>
            <Link
              href="/donate"
              onClick={() => setDrawerOpen(false)}
              className="btn-p w-full mb-4"
            >
              🙏 Donate to Sri Shakti Temple →
            </Link>
            <div className="grid grid-cols-2 gap-2.5">
              {[{ route_path: "/portal", id: "m-portal" }, ...drawerNav].map((item) => (
                <Link
                  key={item.id}
                  href={item.route_path}
                  onClick={() => setDrawerOpen(false)}
                  className="tap-target flex items-center border border-[var(--gold)]/25 bg-white/5 px-3.5 py-2.5 text-xs uppercase tracking-wider font-medium text-[var(--gold-p)] hover:border-[var(--gold-b)] hover:text-[var(--gold-b)]"
                >
                  <span>{labelFor(item.route_path)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
