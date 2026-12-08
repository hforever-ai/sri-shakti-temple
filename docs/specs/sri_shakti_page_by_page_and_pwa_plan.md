# Sri Shakti Temple — Page-by-Page Content, 7-Band Homepage Scroll Journey, Mobile PWA, Admin Studio & Playwright Verification Plan

**Hosting:** US Server `VPS3` (`shrutam-live` · `2.25.146.97`) + Cloudflare Subdomain (`shakti.aarambhax.net`) + PostgreSQL 16 (Zero Hardcoding)  
**Design System:** Exact live-site palette (`#1E0404`, `#BE1820`, `#D07018`, `#ECC030`, `#FFF8F0`) & fonts (`Playfair Display`, `Noto Serif Devanagari`, `Poppins`), built over human-designed `ModernUI` shells (`modern-2026-velora-motion`, `hospitality-events-venue`, `accounting-2026-horizon-banking`, `devotional-hanuman-chalisa`, `shadcn-admin-dashboard`).

---

## 1. Benchmark + Redesigned 7-Band Homepage Scroll Journey (`/`)

### A. What Top US & Global Temples Do (and How We Do Better)
| Benchmark | Strongest Homepage Idea | What They Miss (Our Winning Upgrade) |
| :--- | :--- | :--- |
| **BAPS (`baps.org`)** | **"Daily Satsang / Morning Shringar Photo"** — brings devotees back to the site *every morning* | Static hierarchy; no self-serve 2-tap local supplies or instant Yajman date-picker |
| **ISKCON Centers** | High-energy **Festival Countdowns**, prominent **Live Darshan**, and **Annadanam** counters | Often cluttered headers with competing banners |
| **Chinmaya Mission** | Clear **Balavihar / Youth / Scripture Study** pathways and short Acharya video wisdom | Weak live panchang & daily darshan habit loop |
| **DFW Leaders** (`Plano`, `Frisco`, `Atlanta`) | Plano's **Today's Puja + Texas Panchang**; Atlanta's **top festival ticker**; Frisco's **Dollar-a-Day** | **100% English-only**; broken/spinner calendars; no Two-Bucket Needs, no `$1,000+` Patron pages, no live daily Shringar gallery |

---

### B. Near-Header "Daily Pulse" Concepts (3 Ideas + Our Recommendation)
1. **Option A (Recommended — "Sacred Daily Pulse Ribbon" above/below Navbar, `36px` height):**
   - **Left Pinned Pill:** `🟢 Open Now · Sandhya Aarti 7:45 PM CT` (turns `🔴 LIVE AARTI NOW — Tap to Watch` when streaming).
   - **Center Pause-on-Hover Marquee (`prefers-reduced-motion` safe):** `📅 Today in Carrollton: Margashirsha Shukla Dashami · Nakshatra: Revati · Rahu Kaalam: 1:42–3:01 PM` • `🌸 Today's Chandi Path Yajman: [Family / Sponsor Today $51]` • `🪔 Dec 19 Grand Opening (11 Days — RSVP)` • `🍛 Sunday Annadanam: 2 Co-Sponsor Slots Open`.
   - **Right Pinned Controls:** `EN | हिन्दी | +6` Language Switcher + `AA` Elder Large-Text Toggle.
   - **Mobile (`< 768px`):** Collapses into a sleek swipeable chip strip that auto-hides on scroll down so it never steals screen height.
2. **Option B — Tap-to-Expand "Today Pill" in Navbar:** Compact pill (`🕉️ Tue Dec 8 · Dashami · Aarti 7:45 PM ▾`) opening Today's full Panchang & Morning Shringar photo on tap *(can be combined with Option A!)*.
3. **Option C — Split Top Bar + Floating Bottom Live Aarti Mini-Player:** Best during active 7:45 PM Aarti or morning Chandi Path streams (`UniversalProAudioPlayer`).

---

### C. Top-to-Bottom 7-Band Homepage Scroll Psychology (Desktop `1440×900` & Mobile `390×844`)
Every scroll band answers what a specific visitor (*Regular Devotee*, *First-Time DFW Family*, *Donor / Bucket Helper*, or *Sponsor Seeker*) wants at that exact scroll depth — with `content-visibility: auto` keeping below-the-fold rendering ultra-fast (`LCP < 1.8s`, `INP <= 50ms`):

```text
BAND 0: STICKY HEADER + SACRED DAILY PULSE RIBBON (36px + 60px)
Logo | 🟢 Open / 🔴 Live | Marquee: Tithi · Today's Yajman · Dec 19 | EN|हि|+6 | [Offer Seva]
═════════════════════════════════════════════════════════════════════════════
BAND 1 (0–100dvh) — SANCTUM HERO + "TODAY AT SRI SHAKTI & MORNING ALANKAR"
┌───────────────────────────────────┬───────────────────────────────────────┐
│ 7-Col Hero Sanctum Card           │ 5-Col "Today at Sri Shakti" Live Card │
│ • Veo 3.1-Lite Akhanda Jyoti OR   │ • Live Carrollton Clock (CT)          │
│   Today's Morning Shringar Photo  │ • Countdown: 7:45 PM Aarti (02h 14m)  │
│ • "Pray. Celebrate. Serve. Belong"│ • Daily Panchang (Tithi, Nakshatra,   │
│ • Dec 19 Grand Opening RSVP Pill  │   Rahu Kaalam) + "Sponsor Today $51"  │
└───────────────────────────────────┴───────────────────────────────────────┘
BAND 2 — LIVE DONATION + TWO-BUCKET TEMPLE NEEDS + DONOR OF THE MONTH BENTO
• Top Ribbon: Shakti Deep $1/day (84/300 Families) + Mandir Griha Fund Meter
• Left 7-Col: [Bucket 1: Fund $] / [Bucket 2: Supplies Sets] -> Green / Amber SST-XXXX
• Right 5-Col: "Seva Spotlight of the Month" (1 $1,000+ Patron + 1 Community Champion)
═════════════════════════════════════════════════════════════════════════════
BAND 3 — DEDICATED "SACRED SPONSORSHIPS & YAJMAN HUB" WIDGET (NEW!)
• Tab 1: Daily/Weekly Yajman Date-Picker (Chandi Path $51, Flower Shringar $101,
         Akhanda Jyoti $151/mo, Sunday Annadanam $51/$501 — claim open birthdays/tithis)
• Tab 2: Major Festival & Jagran Sponsorships (Ashtami Jagran $251, Navratri $251,
         Kanya Puja $108, Four Veda Gateways / Murti / Marble Sq-Ft)
• Tab 3: Community & Business Seva Partners (IRS Pub. 598 safe neutral acknowledgment:
         Logo + Name + Location — zero ad/discount wording)
═════════════════════════════════════════════════════════════════════════════
BAND 4 — "DAILY DARSHAN, ALANKAR & MANDIR LIFE" PHOTO & REEL GALLERY (NEW!)
• Filter Chips: [✨ Today's Alankar] [🪔 Aarti & Jagran] [🍛 Annadanam] [📚 Gurukul] [🛕 Build]
• Asymmetric Bento Lightbox (yet-another-react-lightbox) + 9:16 Reel Clips (@vidstack/react)
• 10-Second Phone Upload by Panditji/Sevaks in /admin/gallery-ticker -> Auto-updates Band 4!
═════════════════════════════════════════════════════════════════════════════
BAND 5 — UPCOMING FESTIVALS CALENDAR STRIP + 14 SANCTUM SHRINES CAROUSEL
• Next 3 Major Utsavs / Vrats (1-tap RSVP + .ics Google/Apple Calendar Sync)
• Embla Touch-Swipe Deck of 14 Sanctum Shrines (Real Photos + 1-Tap Mool Mantra Audio)
═════════════════════════════════════════════════════════════════════════════
BAND 6 — "NEW HERE? WHAT TO EXPECT" BRIDGE + PUJAS, GURUKUL & PT. SURESH WISDOM
• 3 Pathways: Book Temple/Home/Car Puja | 8-Lang Gurukul & Free Yoga | First-Visit Guide
• "30-Second Wisdom from Pt. Suresh Acharya" short quote / audio-video card
═════════════════════════════════════════════════════════════════════════════
BAND 7 — WHATSAPP DAILY DARSHAN OPT-IN + 1-TAP PWA INSTALL + GOVERNANCE FOOTER
• "Receive Morning Shringar & Ekadashi Alerts on WhatsApp" (Soft Conversion)
• "📲 Install Sri Shakti Temple App (PWA)" + Map + 501(c)(3) EIN & Bylaws Links
═════════════════════════════════════════════════════════════════════════════
[ MOBILE ONLY < 768px FIXED THUMB BAR: Home | Darshan | Needs | Panchang | Me ]
```

---

## 2. Complete Page-by-Page Content & Visual Asset Plan (All 19 Routes)

Every single page is server-rendered from PostgreSQL (`0%` hardcoded copy in `.tsx`), preserving strict character ceilings (`Headline <= 55 chars`, `Card Body <= 110 chars`) so layouts never break on mobile.

| # | Route | Exact Content & Functional Modules | Source & Generation Method | Visual Assets (Real vs. `Nano Banana 2.1` / `Veo 3.1-Lite`) |
| :- | :--- | :--- | :--- | :--- |
| 1 | **`/`** | 7-Band Homepage + Daily Pulse Ticker (Hero/Alankar, Needs + Spotlight, Sponsorship Hub, Daily Gallery, Calendar/Shrines, First-Visit Bridge, WhatsApp/PWA) | Live site + Smarika + PG live tables (`ticker_announcements`, `daily_darshan_posts`, `sponsorship_slots`, `need_pledges`, `seva_spotlights`) | Real Logo & Deity JPEGs + `Veo 3.1-Lite` `< 600KB` Akhanda Jyoti loop (`AVIF` poster) |
| 2 | **`/live`** | Live Aarti/Chandi Path stream (or 24×7 Akhanda Jyoti fallback), WebSocket Virtual Diya & Bell (`howler` + `canvas-confetti`), 3-script Aarti lyrics drawer, inline `$11/$51` Sankalp | `site_settings.live_stream`, `aarti_lyrics` DB + `@indic-transliteration/sanscript` | `Veo 3.1-Lite` seamless Eternal Flame loop + brass bell/diya UI icons |
| 3 | **`/needs`** | Bucket-1 (`$` → instant **Green ✓**) & Bucket-2 (fractional goods sets like `Handwash Set 1/2/3`, contact + Due Date → `SST-XXXX` **Amber** → **Green ✓**) | `temple_needs`, `temple_need_sets`, `need_pledges` PG tables | `Nano Banana 2.1` cohesive parchment/silk cards for Kitchen, Cleanliness, Gurukul, Puja supplies |
| 4 | **`/sponsorships` & `/donate`** | Interactive Yajman Date-Picker (Chandi Path, Flowers, Annadanam), Festival/Capital Tiers, 13-rung Seva Ladder, Shakti Deep (`$1/day`), Business Seva Partners (IRS Pub. 598 safe), Corporate Matching (`EIN`), Stock & DAF guide | Smarika pp. 34–35 + DFW benchmark (`sponsorship_slots`, `business_seva_partners`, `donation_tiers`, `capital_campaigns`) | `Nano Banana 2.1` Four Veda Gateways, Silver Seva & Marble Lotus art |
| 5 | **`/gallery`** | Full **Daily Darshan, Alankar & Mandir Life** archive (`yet-another-react-lightbox` zoom + 9:16 Reels) filterable by *Today's Alankar, Aarti, Annadanam, Gurukul, Construction* | `daily_darshan_posts`, `media_gallery_items` PG tables | Real priest-uploaded temple photos + optimized festival/reel clips |
| 6 | **`/patrons` & `/patrons/[slug]`** | Founding & `$1,000+` Directory + **Monthly Seva Spotlight**; per-family **Digital Tamrapatra** with fulfilled sevas, family message, WhatsApp share card, & pinned **Family Seva Wishlist** | `patron_profiles` (`is_approved = true`), `seva_spotlights`, `donations` | `Nano Banana 2.1` antique etched-copper & gold-filigree Tamrapatra frame |
| 7 | **`/calendar`** | 4-View Calendar: (1) Mon–Sun Nitya Puja tabs, (2) Carrollton TX Panchang, (3) Monthly Utsav/Vrat grid (`@schedule-x/react` + `.ics`), (4) Open Seva dates & Family Tithis | Smarika pp. 21–28 + `astronomy-engine` + `panchang_days` PG table | `Nano Banana 2.1` subtle lunar phase & Panchang wheel graphics |
| 8 | **`/events/[slug]`** | Dec 19 Grand Opening + 25+ Festival pages: spiritual meaning, hourly schedule, Yajman slots, 1-click RSVP (`vaul` drawer), volunteer sign-up, parking note | Smarika pp. 26–28 expanded via Gemini SEO JSON schema | `Nano Banana 2.1` festival headers (Shivratri, Navratri 9 nights, Diwali) |
| 9 | **`/deities` & `/deities/[slug]`** | 14 individual shrine pages: story, Mool Mantra (native script + Roman + audio), auspicious days, offerings, shrine seva/QR CTA | Smarika pp. 17–19 + live site deity descriptions | **100% Real Temple Deity JPEGs** (`assets/*.jpeg`) — zero synthetic AI idols |
| 10 | **`/pujas` & `/pujas/[slug]`** | Online booking wizard (`react-hook-form` + `zod`) for Navchandi, Chandi Havan, Satyanarayan, Griha Pravesh, **Car Puja**, Samskaras (Temple / Home / Live-Video toggle) | Live site `#pujas` + Smarika p. 32 (`pujas` PG table) | Real `assets/havan.jpg` + `Nano Banana 2.1` still-life aarti thali |
| 11 | **`/puja-samagri` & `/facilities-rental`** | Interactive checkable Samagri checklists per puja (print / WhatsApp / buy Temple Shop kit) + Hall booking for Mata ki Chowki & Weddings | Smarika pp. 14, 32 + priest checklist seed | `Nano Banana 2.1` samagri thali + hall stage schematic |
| 12 | **`/programs`** | 8-Language Gurukul, Bal-Vikas, Hatha Yoga (RYT-200), Dhyan & Free Health Camps with schedule & online registration | Live site `#wellness` + Smarika p. 33 (`programs` table) | `Nano Banana 2.1` warm Gurukul & Yoga studio artwork |
| 13 | **`/about` & `/governance`** | *"From Vidya to Shakti"* timeline, *"A Home, Not a Storefront"*, Four Veda Gateways, Pt. Suresh Acharya & Board bios, Visitor Guide, **501(c)(3) EIN / Bylaws / Transparency** | Smarika pp. 4–15, 36–37 + live site `#team` | **100% Real Photos** (`suresh.jpeg` + 5 trustee photos) + Four Gates illustration |
| 14 | **`/blog/[slug]`** | Local SEO & AI-search (`AEO / /llms.txt`) guides (*"Why US Hindu Dates Differ from India"*, *"Meaning of Daily Chandi Path"*, *"Vidyarambh in DFW"*) | Smarika p. 22 + Gemini-expanded educational articles | `Nano Banana 2.1` editorial header cards |
| 15 | **`/portal`** | Devotee Family App: Email OTP / Passkey / Google login, active `SST-XXXX` QR drop-off passes, 501(c)(3) PDF receipts (`@react-pdf/renderer`), **Family Tithi Vault** | `users`, `families`, `family_tithis`, `donations`, `need_pledges` | Clean parchment UI cards + generated SVG QR codes (`qrcode.react`) |
| 16 | **`/admin/*`** | 8-Module Operations Studio (Seva Desk `SST-XXXX` scanner, Needs Batcher, Sponsorships, **10s Daily Alankar & Ticker Publisher**, Patrons Curator, Priest Sankalp Queue, 8-Lang CMS) | `shadcn-admin-dashboard` shell + RBAC PostgreSQL queries | Clean high-contrast dashboard UI + Recharts/ECharts KPI widgets |

---

## 3. How All Content & Media Are Generated (4-Stage Deterministic Pipeline)

1. **Stage 1 — Ground-Truth Extraction:** Parse the 40-page Smarika PDF + live `srishaktitemple.org` into versioned JSON seed fixtures (`14` shrines, `10` pujas, `8` samskaras, `365` days of Carrollton 2026–27 Panchang via `astronomy-engine`, `25+` festivals, `20` initial Bucket-1 & Bucket-2 Needs).
2. **Stage 2 — Character-Count-Locked Copy Generation:** Run our `google-genai` (`gemini-3.8-flash` via `withGeminiKeyRotation`) seed script with strict JSON `response_schema` enforcing template ceilings (`headline <= 55 chars`, `card_body <= 110 chars`) to enrich festival guides, samagri checklists, and shrine meanings without overflowing UI Bento grids.
3. **Stage 3 — 8-Language Dharmic `i18n` Pipeline (`en, hi, gu, te, pa, mr, bn, ta`):** Translate all database records via `gemini-3.5-flash-lite` with a locked Sanskrit/Dharmic glossary (*Prana Pratishtha, Annadanam, Gotra, Sankalp* preserved accurately) into `entity_translations` & `ui_translations`. Enforce `W3C ILREQ` optical rules (`letter-spacing: normal !important`, `line-height: 1.85` Devanagari, `1.96` Telugu).
4. **Stage 4 — Visual Asset Factory (`agy-flow-cli` · `0` Credits):**
   - **Rule:** Real photos for Panditji, Trustees, and consecrated Murtis; **`Nano Banana 2.1`** + **`Veo 3.1 - Lite`** via `~/.local/bin/agy-flow-cli` (`hforever@gmail.com`) strictly for sacred atmosphere, video flame loops, festival headers, Bucket-2 catalog cards, and Tamrapatra borders.
   - Auto-process every generated asset to `400w / 800w / 1600w` `AVIF` + `WebP` for instant mobile loading.

---

## 4. Mobile-First Native App Experience & Installable PWA (`MobilePwaAppShell`)

Opening `shakti.aarambhax.net` on iPhone or Android gives a full native app experience without App Store fees:
- **Installable Manifest (`manifest.webmanifest`):** `display: "standalone"`, `#1E0404` theme color, maskable temple emblem icon, and OS long-press shortcuts (*Live Aarti*, *Today's Panchang*, *My Drop-Off Pass*).
- **Hybrid Mobile Navigation (`< 768px`):**
  - **Fixed Thumb-Zone 5-Tab Bottom Bar:** `Home` · `Darshan` · `Seva/Needs` · `Panchang` · `My Family` (`>= 48×48px` hit targets + `env(safe-area-inset-bottom)`).
  - **Swipeable Off-Canvas Drawer:** Native CSS `scroll-snap-type: x mandatory` drawer (`100svh`, zero jump on iOS Safari) for secondary pages, 8-language switcher, and **`elder-darshan` Large-Print Reading Mode** (`21–26px`, `>= 7:1` contrast).
  - **Auto-Hiding Top Bar** (`container-type: scroll-state`) slides away on scroll down and reappears instantly on scroll up; **`vaul` Bottom Sheets** handle mobile donations and Bucket-2 sign-ups in 2 thumb taps.
- **Offline Temple Hall Readiness:** Service Worker (`Serwist`) + IndexedDB caches **Today's Panchang**, **Aarti/Chalisa Lyrics**, and the devotee's active **`SST-XXXX` Drop-Off QR Pass** so everything opens instantaneously even inside a crowded temple hall with weak signal, plus optional Web Push reminders for Ekadashi & Aarti.

---

## 5. Role-Based Admin & Temple Operations Studio (`/admin/*`)

Built on `shadcn-admin-dashboard` + `@tanstack/react-table` + `@tanstack/react-virtual` + `UniversalSearchSortExportBar` (typo-tolerant search + UTF-8 BOM Excel/CSV & PDF exports) with strict RBAC (`DEVOTEE`, `SEVAK_DESK`, `PRIEST`, `TREASURER`, `SUPER_ADMIN`):

1. **`/admin` — Executive KPI Dashboard:** Live funds vs. goal (`@number-flow/react`), active *Shakti Deep* monthly sustainers, open vs. fulfilled Bucket-1 & Bucket-2 counts, and upcoming RSVP headcounts.
2. **`/admin/seva-desk` — 1-Tap Front-Desk Check-In:** Search by `SST-1042`, phone number, or scan devotee's QR with tablet/phone camera (`@yudiel/react-qr-scanner`) → click **`Mark Received`** → flips website card **Green ✓** and sends automated WhatsApp/email in-kind receipt. Includes overdue (`Due Date + 3 days`) release queue.
3. **`/admin/needs` — Two-Bucket Needs & Auto-Batch Splitter:** Create a Bucket-1 cash item or Bucket-2 goods item; type *"36 Handwash Soaps, 12 per set"* and auto-generate `Set 1, Set 2, Set 3` in one click.
4. **`/admin/sponsorships` — Yajman Slots & Business Partners:** Manage open/booked Chandi Path, Flower Shringar & Annadanam dates and approve IRS-safe Business Seva Partner acknowledgments (`business_seva_partners`).
5. **`/admin/gallery-ticker` — 10-Second Daily Alankar Upload & Header Ticker:** Snap/upload Morning Shringar photos on phone (auto-compressed client-side via `browser-image-compression`) → updates Homepage Band 1/Band 4 + `/gallery` + generates 1-tap WhatsApp Daily Darshan share card; manage `ticker_announcements` strip.
6. **`/admin/patrons` — `$1,000+` Patrons & Monthly Spotlight Curator:** Review/approve opt-in Patron Legacy pages (`/patrons/[slug]`), toggle privacy (`Anonymous Devotee Family`), and pick each month's **Patron + Everyday Seva Spotlight**.
7. **`/admin/pujas` — Panditji's Priest Queue & Daily Sankalp Print Sheet:** Confirm Temple/Home/Video puja requests, assign priest, and print a 1-click daily A4 **Sankalp List** (all Donor/Seva Family Names + Gotra/Nakshatra for morning Chandi Path & Sandhya Aarti).
8. **`/admin/calendar` & `/admin/cms` — Events, Live Stream Toggle & 8-Language CMS:** Edit festival schedules, export RSVP rosters, flip the **Live Darshan Stream URL / `🔴 LIVE NOW` toggle**, and run 1-click AI translation sync + `revalidateTag` instant publish.

---

## 6. Cutting-Edge Stack & Mandatory Playwright Multi-Viewport Verification

- **Modern Web Tech:** `Next.js 15 (App Router)` + `React 19` + `TypeScript 5 (strict)` + `PostgreSQL 16` (`VPS3`) + `Tailwind CSS` + `Radix/Shadcn` + `Speculation Rules` (`0ms` prefetch) + Cross-Document View Transitions + `Serwist` PWA + `JSON-LD` + `/llms.txt`.
- **Automated Playwright E2E + 4-Viewport Visual Gate (Mandatory Before Deploy):**
  - **4 Verified Viewports:** Desktop (`1440×900`), Tablet Seva Desk (`1024×768`), iPhone PWA (`390×844`), Android Mobile (`360×800`).
  - **End-to-End Automated Assertions:**
    1. Zero horizontal overflow (`scrollWidth <= innerWidth`), `CLS = 0.00`, `LCP < 2.0s`, zero console/HTTP 5xx errors.
    2. **8-Language Switch Test:** Switch `en → hi → gu → te` on `/` and `/deities/maa-durga`, confirming PostgreSQL-backed copy + `W3C ILREQ` typography render cleanly with zero clipped text.
    3. **Header Ticker, Sponsorship & Gallery Verification:** Verify Daily Pulse Ticker pauses on hover, Sponsorship Date-Picker locks an open Yajman slot, and Gallery lightbox (`yet-another-react-lightbox`) opens Band 4 photos cleanly.
    4. **Bucket-1 Instant Green Test:** Click `Donate $85` → verify DB transaction commits and homepage + `/needs` card flips to **Green (`Fulfilled ✓`)**.
    5. **Bucket-2 Full Operational Roundtrip:** Claim `Handwash Set 2` → validate required Name/Mobile/Email/Due Date → verify unique `SST-XXXX` ID & **Amber** state → log in as `SEVAK_DESK` at `/admin/seva-desk` → check in `SST-XXXX` → verify website card flips **Green (`Fulfilled ✓`)**.
    6. **Patron (`$1,000+`) & Spotlight Flow:** Verify `/patrons/[slug]` Digital Tamrapatra, pinned Family Seva Wishlist, and Homepage Spotlight integration.
    7. **PWA & Security Check:** Verify `manifest.webmanifest`, active Service Worker, `/health/live` (`< 5ms`), `/health/ready` (`PostgreSQL SELECT 1`), and `/metrics` before running `safe_atomic_deploy.py` to `VPS3`.
