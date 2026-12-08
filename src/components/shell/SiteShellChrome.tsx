"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Award,
  BookOpen,
  Building2,
  Calendar,
  Flame,
  HeartHandshake,
  Home,
  Images,
  Info,
  Landmark,
  Menu,
  PackageCheck,
  Phone,
  ScrollText,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
  X,
} from "lucide-react";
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

function NavIcon({ name, className }: { name: string | null; className?: string }) {
  const cls = className ?? "h-4 w-4";
  switch (name) {
    case "Home":
      return <Home className={cls} />;
    case "Flame":
      return <Flame className={cls} />;
    case "PackageCheck":
      return <PackageCheck className={cls} />;
    case "Sparkles":
      return <Sparkles className={cls} />;
    case "Calendar":
      return <Calendar className={cls} />;
    case "Landmark":
      return <Landmark className={cls} />;
    case "ScrollText":
      return <ScrollText className={cls} />;
    case "Award":
      return <Award className={cls} />;
    case "HeartHandshake":
      return <HeartHandshake className={cls} />;
    case "UserCheck":
      return <UserCheck className={cls} />;
    case "ShoppingBag":
      return <ShoppingBag className={cls} />;
    case "Building2":
      return <Building2 className={cls} />;
    case "BookOpen":
      return <BookOpen className={cls} />;
    case "Images":
      return <Images className={cls} />;
    case "ShieldCheck":
      return <ShieldCheck className={cls} />;
    case "Settings":
      return <Settings className={cls} />;
    default:
      return <Info className={cls} />;
  }
}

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
      {/* Band 0: Sacred Daily Pulse Ticker Bar */}
      <div className="bg-[var(--night)] text-[var(--cream)] border-b border-[var(--gold-b)]/30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-1.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-block h-2.5 w-2.5 rounded-full ${
                darshanStatus.isOpenNow ? "bg-emerald-400 animate-pulse" : "bg-[var(--saffron-lt)]"
              }`}
              aria-hidden="true"
            />
            <span className="text-xs font-semibold text-[var(--gold-pale)]">
              {darshanStatus.statusLabel}
            </span>
            <span className="hidden md:inline text-xs text-[var(--cream)]/75">
              · {darshanStatus.nextTransitionLabel}
            </span>
          </div>

          <div className="sst-ticker-wrap overflow-hidden flex-1 mx-2 hidden sm:block">
            <div className="sst-ticker-track gap-8 text-xs">
              {[...tickers, ...tickers].map((item, idx) => (
                <Link
                  key={`${item.id}-${idx}`}
                  href={item.link_path}
                  className="inline-flex items-center gap-2 whitespace-nowrap text-[var(--cream)]/95 hover:text-[var(--gold-b)] transition"
                >
                  <span className="rounded px-1.5 py-0.5 text-xs font-semibold bg-[var(--crimson)] text-white">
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

      {/* Primary Header */}
      <header className="sticky top-0 z-40 bg-[var(--cream)]/95 backdrop-blur-md border-b border-[var(--border-gold)] shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <img
              src="/assets/temple/om-logo.png"
              alt="Sri Shakti Temple Om"
              width={40}
              height={40}
              className="h-10 w-10 rounded-full object-cover border border-[var(--gold-b)]"
            />
            <div className="leading-tight">
              <div className="font-display text-lg sm:text-xl font-bold text-[var(--crimson-dk)] tracking-tight">
                {dict["brand.temple_name"] ?? identity.name}
              </div>
              <div className="text-xs text-[var(--text-muted)] hidden sm:block">
                {dict["brand.tagline"] ?? identity.tagline}
              </div>
            </div>
          </Link>

          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-1">
            {headerNav.map((item) => {
              const active = pathname === item.route_path || (item.route_path !== "/" && pathname.startsWith(item.route_path));
              return (
                <Link
                  key={item.id}
                  href={item.route_path}
                  className={`px-3 py-2 rounded-full text-sm font-medium transition whitespace-nowrap inline-flex items-center gap-1.5 ${
                    active
                      ? "bg-[var(--crimson)] text-white shadow-xs"
                      : "text-[var(--text)] hover:bg-[var(--cream-warm)] hover:text-[var(--crimson)]"
                  }`}
                >
                  <span>{labelFor(item.route_path)}</span>
                  {item.badge_type === "LIVE" && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400" aria-label="Live" />
                  )}
                  {item.badge_type === "URGENT" && !active && (
                    <span className="rounded-full bg-[var(--saffron)]/20 text-[var(--crimson-dk)] px-1.5 text-xs font-bold">
                      Seva
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/portal"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-gold)] bg-white px-3.5 py-2 text-xs font-semibold text-[var(--text)] hover:border-[var(--crimson)] transition"
            >
              <UserCheck className="h-4 w-4 text-[var(--crimson)]" />
              <span>{labelFor("/portal")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open Full Menu"
              className="tap-target inline-flex items-center justify-center rounded-full border border-[var(--border-gold)] bg-white p-2 text-[var(--text)] hover:bg-[var(--cream-warm)] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="flex-1 pb-24 lg:pb-12">{children}</main>

      {/* Band 7: Temple Footer (Desktop + Mobile bottom breathing room) */}
      <footer className="bg-[var(--night)] text-[var(--cream)] pt-12 pb-28 lg:pb-12 border-t-4 border-[var(--gold-b)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/assets/temple/om-logo.png"
                alt="Sri Shakti Temple"
                width={44}
                height={44}
                className="h-11 w-11 rounded-full border border-[var(--gold-b)]"
              />
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--gold-pale)]">
                  {identity.name} · Carrollton, TX
                </h2>
                <p className="text-sm text-[var(--cream)]/80">{identity.tagline}</p>
              </div>
            </div>
            <p className="text-sm text-[var(--cream)]/85 leading-relaxed">
              {identity.address} · {identity.tax_status} (EIN: {identity.ein}).
            </p>
            <p className="text-sm text-[var(--gold-pale)]">
              Darshan Hours Today: {darshanStatus.todayScheduleSummary}
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-sm">
              <a
                href={`tel:${identity.phone.replace(/[^+\d]/g, "")}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2F0909] border border-[var(--gold-b)]/40 px-3.5 py-2 text-[var(--gold-pale)] hover:bg-[var(--crimson)] hover:text-white transition"
              >
                <Phone className="h-4 w-4" />
                <span>Head Priest: {identity.phone}</span>
              </a>
              <Link
                href="/about"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#2F0909] border border-[var(--gold-b)]/40 px-3.5 py-2 text-[var(--cream)] hover:border-[var(--gold-b)] transition"
              >
                <span>Plan Your First Visit →</span>
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--gold-b)] mb-3">
              Sacred Portals
            </h3>
            <ul className="space-y-2 text-sm text-[var(--cream)]/85">
              <li><Link href="/live" className="hover:text-[var(--gold-b)]">Live Darshan & Virtual Diya</Link></li>
              <li><Link href="/needs" className="hover:text-[var(--gold-b)]">Two-Bucket Temple Needs</Link></li>
              <li><Link href="/sponsorships" className="hover:text-[var(--gold-b)]">Yajman & Shakti Deep ($1/day)</Link></li>
              <li><Link href="/patrons" className="hover:text-[var(--gold-b)]">$1,000+ Founding Patrons</Link></li>
              <li><Link href="/calendar" className="hover:text-[var(--gold-b)]">2026–2027 Carrollton Panchang</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[var(--gold-b)] mb-3">
              Services & Governance
            </h3>
            <ul className="space-y-2 text-sm text-[var(--cream)]/85">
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
      </footer>

      {/* Mobile PWA 5-Tab Bottom Navigation Bar */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[var(--border-gold)] pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_14px_rgba(30,4,4,0.08)]"
      >
        <div className="grid grid-cols-5 h-16">
          {mobileNav.slice(0, 4).map((item) => {
            const active = pathname === item.route_path;
            return (
              <Link
                key={item.id}
                href={item.route_path}
                className={`flex flex-col items-center justify-center gap-0.5 text-xs font-medium ${
                  active ? "text-[var(--crimson)] font-bold" : "text-[var(--text-muted)]"
                }`}
              >
                <NavIcon name={item.icon_name} className="h-5 w-5" />
                <span className="truncate max-w-[68px]">{labelFor(item.route_path)}</span>
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 text-xs font-medium text-[var(--text-muted)]"
          >
            <Menu className="h-5 w-5" />
            <span>More</span>
          </button>
        </div>
      </nav>

      {/* Slide-Up Full Menu Drawer for Mobile / Quick Jump */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl bg-[var(--cream)] border border-[var(--border-gold)] p-5 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--border-gold)] pb-3 mb-4">
              <span className="font-display text-lg font-bold text-[var(--crimson-dk)]">
                Sri Shakti Temple Menu
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="tap-target inline-flex items-center justify-center rounded-full bg-white border border-[var(--border-gold)] p-2"
                aria-label="Close Menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {[{ route_path: "/portal", icon_name: "UserCheck", id: "m-portal" }, ...drawerNav].map((item) => (
                <Link
                  key={item.id}
                  href={item.route_path}
                  onClick={() => setDrawerOpen(false)}
                  className="tap-target flex items-center gap-2.5 rounded-xl bg-white border border-[var(--border-gold)] px-3 py-2.5 text-sm font-medium text-[var(--text)] hover:border-[var(--crimson)]"
                >
                  <NavIcon name={item.icon_name} className="h-4 w-4 text-[var(--crimson)] shrink-0" />
                  <span className="truncate">{labelFor(item.route_path)}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
