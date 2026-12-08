# Sri Shakti Temple — Consolidated US Benchmark, Zero-Hardcoding Postgres & Innovation Blueprint

**Prepared for:** Panditji (Pt. Suresh Acharya) & Founding Board  
**Live Reference Audited:** `https://www.srishaktitemple.org/` (`2,503`-line static HTML)  
**Locked US Demo Infrastructure:** **`VPS3` (`shrutam-live`, `2.25.146.97`, Boston US)** · **Cloudflare Subdomain (`shakti.aarambhax.net` / `shakti.aarambhax.in`)** · **PostgreSQL 16 (Zero Hardcoding)**  

---

## 1. Locked Infrastructure & Zero-Hardcoding Constitution

1. **Hosting Server (`VPS3` / `shrutam-live` — `2.25.146.97`):** Deployed at `/opt/sri-shakti-temple` via atomic symlink release (`safe_atomic_deploy.py`), binding `127.0.0.1:<port>` behind Apache 2.4 (`mpm_event` + `proxy_wstunnel` for live darshan WebSocket counters) + `systemd`, exposing `/health/live`, `/health/ready`, and `/metrics`.
2. **Cloudflare Subdomain (Instant SSL Mode `Full`):** **`shakti.aarambhax.net`** (Zone `fd0e938cdf4a986630120f4b4b4de80c` — or `shakti.aarambhax.in` Zone `694d2218de36d8ec072adc02f8bff829`) for the Panditji live demo, trivially switched to `www.srishaktitemple.org` via DNS once approved.
3. **100% PostgreSQL Data-Driven (Zero Hardcoding):** **Zero UI copy, schedules, panchang tithis, shrine descriptions, pujas, donation tiers, bucket items, or translations hardcoded in `.tsx` files.** All content lives in PostgreSQL 16 (`sri_shakti_temple` DB on `VPS3`), stored in `UTC` (`TIMESTAMPTZ`) and rendered in `America/Chicago` (`MarketZone.US_CENTRAL`), served via Next.js Server Components with tag-based cache invalidation (`revalidateTag`) for `< 50ms` cached reads and instant admin updates.

---

## 2. Brand Consistency Contract (Exact Live-Site Persona, Fonts & Colors)

| Brand Token | Exact Live-Site Value | Usage Across All Pages |
| :--- | :--- | :--- |
| **Persona & Tagline** | *"Pray. Celebrate. Serve. Belong. — A Home for Dharma in North Texas"* | Warm, dignified Vedic Shakti Peeth voice; bilingual across every route. |
| **Typography** | `Playfair Display` (`700, 900, 400i`) · `Noto Serif Devanagari` (`400, 600, 700`) · `Poppins` (`300–600`) | Sacred headings, Devanagari mantras/titles, clean modern UI controls. |
| **Color Palette** | `--night: #1E0404` · `--crimson: #BE1820` · `--saffron: #D07018` · `--gold-b: #ECC030` · `--purple: #601888` · `--cream: #FFF8F0` · `--text: #1A0606` | Preserves 100% continuity with `srishaktitemple.org` & WCAG AA contrast (`>= 4.5:1`). |
| **Real Media** | 18 verified files (`om-logo.png`, `havan.jpg`, 10 deity JPEGs, `suresh.jpeg`, 5 trustee JPEGs) | Served via responsive `<picture>` (AVIF/WebP) with fixed `aspect-ratio` (`CLS = 0`). |

---

## 3. US Hindu Temple Website Audit (6 Temples Audited Dec 8, 2026)

We audited 6 active US Hindu temple sites to combine their strongest pages and eliminate their gaps:

| Temple | Strongest Pages & Features (Adopt) | Missing / Broken Gaps (Our Edge) |
| :--- | :--- | :--- |
| **Karya Siddhi Hanuman** (Frisco, `dallashanuman.org`) | `/calendar`, `/puja-services/pradhana-sevas`, `/classes/*`, `/cafeteria`, `/about/parking`, **Dollar-a-Day** (`/donate/hanuman-setu-bandha`), **Donor Wall** rules (36-char limit), `/donate/corporate-matching` | Homepage & `/calendar` render empty `"Loading temple calendar…"` JS spinners (hurts SEO); separate `DallasHanumanStore.org` cart; **English-only**; no Bucket-2 goods sign-up. |
| **Sri Ganesha** (Plano, `sriganeshatempleplano.org`) | **Best Homepage in DFW:** Above-fold *"Today's Puja Schedule"* + **Live Local Texas Panchang** (*Tithi, Nakshatra, Paksha, Rahu Kaalam*) + *"Sacred Giving — Choose Your Seva"* 3 cards (**Dollar-a-Day**, **Mortgage Seva** — \$40k/mo split across 500 families, **Loyalty Program**) + `/blog/*` festival guides | `/temple-calender` navbar link returns `404`; **English-only**; no live darshan player on homepage; no fractional supplies sign-up; no \$1,000+ patron pages. |
| **Shri Ram Mandir** (Plano, `shrirammandir.org`) | Community service positioning (Blood Drives, Health Fairs, Seniors, Youth), `/pooja-services`, `/gurukul`, `/membership`, `/sponsor`, `/volunteer`, QR newsletter | Events are static text or PDF downloads; no live Panchang; **English-only**; no interactive seva/needs tracker. |
| **DFW Hindu Temple** (Irving, `dfwhindutemple.org`) | 13-rung donation ladder (\$11–\$2,500) capturing **Gotra, Nakshatra, Spouse & Children** on form; `/hinduism/*` philosophy pages; *Puja Items List*; *Vidya Vikas* | Outdated `/calendar/` ("Calendar 2022" PDF + "No event found!"); cluttered mega-menu; **English-only**. |
| **Radha Krishna** (Allen, `radhakrishnatemple.net`) | High-intent SEO pages (`/car-pooja`, `/dallas-wedding-venue`, `/griha-pravesh`, `/astrology-services`, `/daily-yoga`, `/balmukund`), Seniors Club, Youth Academy | Broken template links leaked in nav; `/live-services` returns `404`; **English-only**. |
| **Hindu Temple of Atlanta** (`hindutempleofatlanta.org`) | `/pages/panchang`, `/pages/pooja-supplies`, **`/pages/articles-of-incorporation-and-bylaws`** (governance trust), `/collections/at-home-services` | Generic e-commerce shop feel; **English-only**; no in-kind goods sets or patron legacy pages. |

### 7 Winning Innovations None of These US Temples Combine Today
1. **8-Language Roots `i18n` (DB-Backed):** Every audited US temple is English-only. Offering **English, हिन्दी, ગુજરાતી, తెలుగు, ਪੰਜਾਬੀ, मराठी, বাংলা, தமிழ்** connects elders & youth directly to their roots and ranks in regional searches.
2. **Two-Bucket "Temple Needs" (`/needs` + Everywhere Strip):** Instant **Bucket-1** money-to-green fulfillment + **Bucket-2** fractional physical goods (`Handwash Set 1/2/3`, `SST-XXXX` ID, Due Date, Sevak Desk check-in).
3. **4-View Server-Rendered Mandir Calendar (`/calendar`):** Daily Puja + Live Carrollton Panchang + Monthly Filterable Grid + Family Tithi Overlay (zero blank spinners, zero stale PDFs).
4. **Homepage Conversion Architecture:** Live *Today's Puja & Panchang* + *3-Card Sacred Giving* + *Urgent Bucket Needs* + *Seva Spotlight* above/near the fold.
5. **Interactive Virtual Darshan & Live Aarti Sanctum (`/live` + Floating PiP):** Dual-mode Live Aarti / 24×7 Akhanda Jyoti stream with virtual diya offering, live WebSocket counter, and synchronized multi-language Aarti lyrics.
6. **\$1,000+ Digital Tamrapatra Patron Pages (`/patrons/[slug]`) + Peer-to-Peer Family Seva Wishlist.**
7. **High-Intent Local DFW SEO Pages:** Dedicated routes for `/pujas/car-puja`, `/facilities-rental` (Mata ki Chowki & Weddings), `/puja-samagri`, and `/governance` (501(c)(3) / EIN / Bylaws).

---

## 4. Deep-Dive Architecture: Homepage, Calendar, Pages, `i18n`, Live Darshan & AI Media

### Pillar 1: Homepage Donation & Conversion Flow (`/`)
1. **Top Utility Strip:** Live Open/Closed badge (`Open Now · Evening Darshan 5:00–8:30 PM CT`), Today's Carrollton Tithi & Rahu Kaalam, **Language Switcher (`EN | हि | गु | తె | ਪੰ | ਮ`)**, and **`🔴 Live Darshan`** pill.
2. **Hero Sanctum:** Sacred Maa Shakti visual (enhanced with a lightweight `Veo 3.1 - Lite` golden jyoti loop), *"Pray. Celebrate. Serve. Belong."*, and 3 CTAs (`Plan Visit`, `Grand Opening Dec 19 RSVP`, `Offer Seva`).
3. **"Today at Sri Shakti" Dual Bar:** Left = Today's Nitya Puja & Sandhya Aarti countdown (`7:45 PM CT`); Right = Today's Carrollton Panchang (*Vikram Samvat 2083, Tithi end-time, Nakshatra, Rahu Kaalam*).
4. **Sacred Giving & Live Needs Hub (3-Row Homepage Block):**
   - **Row A — Core Temple Lifeline Cards (3 Pillars):**
     1. *Shakti Deep Seva (`\$1/day` / `\$31/mo`):* Recurring monthly sustainer with live goal bar (*"84 / 300 Founding Sustainer Families"*).
     2. *Mandir Griha / Building & Capital Seva:* Transparent monthly facility target or Square-Foot / Four-Veda-Gate sponsorship.
     3. *Sunday Annadanam & Daily Chandi Path Sankalp:* Pick a date right from the homepage (`\$51` co-sponsor to `\$501` full Sunday).
   - **Row B — Live Two-Bucket "Urgent Temple Needs" Strip (4 Cards):** 2 Bucket-1 items (`Donate \$85` → turns **Green**) + 2 Bucket-2 sets (`Handwash Set 2 of 3` → `Sign Up` → `SST-XXXX` **Amber** → **Green**), plus *"View All Temple Needs →"*.
   - **Row C — "Seva Spotlight of the Month" (Dual Honor):** 1 **\$1,000+ Patron Family** + 1 **Everyday Seva / Bucket-2 Champion** paired right beside the monthly Bucket completion meter.

### Pillar 2: 4-View Mandir Calendar & Carrollton Panchang (`/calendar`)
Served 100% from PostgreSQL (`America/Chicago`), zero stale PDFs:
- **View 1 — Daily & Weekly Nitya Puja Tabs:** Mon–Sun schedule (7:00 AM Snan, Morning Chandi Path, 11:00 AM Hanuman Chalisa, 7:00/7:30 PM weekday stotras, 2nd-Friday Mata ki Chowki, Saturday Sundarkand, Sunday Vishesh Archana + Mahaprasad).
- **View 2 — Carrollton Daily Panchang (`panchang_days` table):** Calculated for `32.9537° N, 96.8903° W` — Sunrise/Sunset, Tithi + end-time, Nakshatra, Paksha, Rahu Kaalam, Abhijit Muhurat, Vrat badges, plus explanation of why US Central dates can precede India by 1 day.
- **View 3 — Monthly & Annual Utsav Grid + `.ics` Feed:** Filterable by *Major Utsav, Vrat/Ekadashi, Bhagwati Jagran, Gurukul/Youth, Health Camp*, with 1-click RSVP and Google/Apple Calendar `.ics` subscription.
- **View 4 — Seva Date Availability & Family Tithi Overlay:** Shows booked vs. open Chandi Path (`\$51`), Shringar (`\$101`), and Annadanam dates, plus saved personal Tithi anniversaries for logged-in devotees.

### Pillar 3: Consolidated Sitemap & Zero-Hardcoding Page-Serving Pipeline
```
Browser (/[locale]/...)
   │
   ▼
Next.js 15 App Router (SSR + revalidateTag Cache < 50ms + Schema.org JSON-LD)
   │
   ▼
5-Layer Domain Modules (views -> hooks -> services -> repositories -> models)
   │  [All text, schedules, translations, and settings fetched via Parameterized SQL]
   ▼
PostgreSQL 16 on VPS3 (sri_shakti_temple DB, TIMESTAMPTZ UTC)
   ├── site_settings, navigation_items, cms_pages
   ├── entity_translations & ui_translations (8 locales)
   ├── deities (14 shrines), pujas, programs, aarti_lyrics
   ├── panchang_days, events, event_rsvps
   ├── temple_needs, temple_need_sets, need_pledges (SST-XXXX + unique active pledge lock)
   ├── donations, patron_profiles ($1,000+), seva_spotlights
   └── users, sessions, families, family_tithis, puja_bookings
```

**Consolidated Public & Portal Routes:**  
`/` · `/live` · `/about` · `/governance` · `/deities/[slug]` (×14) · `/pujas/[slug]` (incl. `/pujas/car-puja`) · `/puja-samagri` · `/facilities-rental` · `/calendar` · `/events/[slug]` · `/programs` · `/needs` · `/donate` · `/patrons/[slug]` · `/blog/[slug]` · `/portal` · `/admin`

### Pillar 4: Multi-Language `i18n` ("Connected to Roots")
- **8 Gurukul-Matched Locales:** `en` (English), `hi` (हिन्दी), `gu` (ગુજરાતી), `te` (తెలుగు), `pa` (ਪੰਜਾਬੀ), `mr` (मराठी), `bn` (বাংলা), `ta` (தமிழ்) — starting with full EN/HI/GU/TE at launch and rolling out the remaining 4 via the same `entity_translations` & `ui_translations` tables.
- **SEO `hreflang` URLs:** `/en/...`, `/hi/...`, `/gu/...`, `/te/...` so families searching in regional languages across DFW find the temple directly.
- **Dharmic Glossary Translation Pipeline:** Admin edits content once in English/Hindi → background worker translates via `gemini-3.5-flash-lite` structured JSON with sacred glossary protection (*Prana Pratishtha*, *Annadanam*, *Gotra*, *Sankalp* preserved authentically) → stored in PostgreSQL with instant Panditji override.
- **Triple-View Mantra & Aarti Reader:** Native Script + Roman Transliteration + Meaning side-by-side so US-born children can read and sing along effortlessly.

### Pillar 5: Live Darshan Sanctum (`/live`) & `Nano Banana 2.1` + `Google Flow` Media
1. **Live Darshan & Daily 7:45 PM Aarti Sanctum:**
   - **Dual Mode (DB-controlled):** Switches seamlessly between **Live Camera Stream** (during Morning Chandi Path & 7:45 PM Aarti, triggering a site-wide `"🔴 LIVE NOW"` badge) and **24×7 Akhanda Jyoti Eternal Flame Mode** (seamless glowing flame loop + optional gentle tanpura/mantra audio).
   - **Interactive Devotee Experience:**
     - **🪔 Virtual Diya & Flower Offering:** 1-tap glowing diya + WebSocket live counter (`"1,248 Diyas Lit This Week"` via `VPS3` `proxy_wstunnel`).
     - **📿 Synchronized Aarti & Chalisa Drawer:** Follow *Jai Ambe Gauri* or *Hanuman Chalisa* live in your chosen language + Roman script.
     - **🙏 Instant Sankalp & E-Hundi:** Offer a `\$11` Deep Seva or `\$51` Chandi Path sankalp right beside the video.
2. **Utilizing `🍌 Nano Banana 2.1` & `Google Flow Veo 3.1 - Lite` (`0` Credits via `agy-flow-cli`):**
   - **Sacred Guardrail:** Zero synthetic AI human faces for trustees and zero AI idols replacing the temple's consecrated *murtis* (real sanctum photography used post-Prana Pratishtha).
   - **4 High-Impact Asset Pipelines:**
     1. **6-Second Seamless Sanctum Video Loops (`Veo 3.1 - Lite`):** Glowing Akhanda Jyoti flame, brass bells & marigold petals, Four Veda Gateways light reveal (`< 600KB` WebM + AVIF poster for fast mobile LCP).
     2. **Festival & Event Banners (`Nano Banana 2.1`):** Bespoke crimson-gold headers for Dec 19 Opening, Shivratri, Navratri 9 nights, and WhatsApp invitation cards.
     3. **Bucket-1 & Bucket-2 Seva Catalog Cards (`Nano Banana 2.1`):** Warm, cohesive product imagery on `#FFF8F0` parchment/maroon silk for `/needs` (Annadanam grain bags, ghee jars, eco-plates, silver puja vessels, classroom kits).
     4. **\$1,000+ Digital Tamrapatra & Patron Share Frames (`Nano Banana 2.1`):** Antique etched-copper & gold-filigree borders for `/patrons/[slug]` and family blessing cards.

---

## 5. Phased Execution Roadmap (Ready to Build on Approval)

1. **Phase A — Foundation & DB (`VPS3` + Cloudflare `shakti.aarambhax.net`):** Provision `sri_shakti_temple` PostgreSQL 16 DB, paired `migrations/*.up.sql/.down.sql`, seed 100% of live-site content + 2026–27 Panchang + initial 20 Bucket-1/2 Needs + sample \$1,000+ Patrons, and stand up Next.js 15 5-layer skeleton with `/health/live`, `/health/ready`, `/metrics`.
2. **Phase B — Core Public Pages, `i18n` & Calendar:** `/` (Home with Hero, Today's Puja/Panchang, Sacred Giving & Urgent Needs), `/about`, `/deities/[slug]` (14 shrines), `/calendar`, `/events/[slug]`, `/pujas/[slug]`, `/programs`, and EN/HI/GU/TE translations.
3. **Phase C — Operational Workflows (`/needs`, `/patrons`, `/live`, `/portal`, `/admin`):** Two-Bucket green/amber flows + `SST-XXXX` ID generator, Sevak Desk 1-tap check-in, \$1,000+ Patron Digital Tamrapatra + Seva Spotlight, Live Darshan WebSocket diya counter + lyrics drawer, and Playwright Desktop (`1440x900`) + Mobile (`390x844`) verification before deploying via `safe_atomic_deploy.py` to `VPS3`.
