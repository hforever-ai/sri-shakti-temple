# GEMINI AI STUDIO ("CREATE APP" / NEON) MASTER PROMPT — Sri Shakti Temple (`श्री शक्ति मंदिर`), Carrollton, TX

> **How to Use With Google AI Studio / Gemini "Create App" (Neon Engine):**
> 1. Upload **`sri-shakti-temple-ai-studio.zip`** (or attach the zip + `/assets/temple/*` & `/assets/sacred/*` images) inside AI Studio App Mode.
> 2. Copy everything inside the `text` code block below and paste it verbatim as your Build Prompt.
> 3. Notice that all API mutations are isolated inside `src/services/templeApiAdapter.ts` using exact integer `amountCents` + `America/Chicago` contracts matching our live PostgreSQL 16 routes (`/api/needs/fund`, `/api/needs/pledge`, `/api/donate`, `/api/events/rsvp`, `/api/pujas/book`, `/api/facilities/book`, `/api/programs/enroll`, `/api/live/offering`, `/api/portal/tithis`, `/api/admin/needs-checkin`, `/api/admin/spotlight`, `/api/admin/ticker`) in `migrations/0001_sri_shakti_platform.up.sql`, so integrating the Neon-generated frontend back into our live `VPS3` repo requires **zero backend rewrites**.

---

## 📋 COPY EVERYTHING INSIDE THE CODE BLOCK BELOW INTO GEMINI "CREATE APP" / AI STUDIO

```text
You are a Principal Product Designer, Sacred Aesthetics Art Director, and Staff TypeScript/React Architect rebuilding the official web platform and installable PWA for **Sri Shakti Temple (श्री शक्ति मंदिर)** in Carrollton, Texas (`1507 W Hebron Pkwy, Carrollton, TX 75010` · IRS 501(c)(3) EIN `93-4027594` · Official Launch & Prana Pratishtha: **Saturday, December 19, 2026**).

You have the existing project zip attached, including:
- `reference/srishaktitemple_original_live.html` — the ORIGINAL human-crafted live site (`srishaktitemple.org`) with its authentic colors, Sanskrit spirit, 16-petal Shaktipeeth Trishul-Lotus Yantra, Akhanda Jyoti clay diya, and warm editorial soul.
- `public/assets/temple/*` (18 real shrine, priest, havan, and trustee photos) + `public/assets/sacred/*` (8 sacred devotional illustrations).
- `migrations/0001_sri_shakti_platform.up.sql`, `migrations/0002_seed_sri_shakti_master.up.sql`, `config/app_config.json`, `config/seed_config.json`, `src/app/api/*`, and `src/modules/*` — our working PostgreSQL 16 database schema and backend API contracts.

Your mission: **Keep 100% of the PostgreSQL data contracts, Two-Bucket Temple Needs business logic, `$1,000+` Patron pages, Donor of the Month engine, and authentic `srishaktitemple.org` soul — and COMPLETELY REDESIGN the UI/UX so it looks and feels like a warm, human-crafted, flagship US Hindu Temple website (on par with Radha Krishna Temple of Dallas & Karya Siddhi Hanuman Temple Frisco), NEVER an AI-generated SaaS/ERP dashboard.**

======================================================================
SECTION A — ROOT-CAUSE POST-MORTEM: WHAT WAS BROKEN IN THE PREVIOUS BUILD
("KYA GALTI THI" — STRICTLY FORBIDDEN ANTI-PATTERNS)
======================================================================
Before writing a single line of JSX or CSS, understand the 5 exact visual/UX mistakes in the attached `src/` files and ELIMINATE ALL FIVE:

1. **FATAL MISTAKE #1 — Shoving Dark-Maroon Header/Footer Slabs Into the Middle of Pages ("हेडर-फुटर को घुसा दिया बीच में"):**
   - The previous build stacked TWO dark bars at the top (`.sst-pulse-bar` `#140202` + `.sst-topnav` `#1E0505`), dropped a massive dark-maroon footer-like block (`.sst-bg-maroon` `#3A0808 -> #5E1410`) AND heavy dark-crimson spreadsheet headers (`.ppt-box-head-single`) directly into the middle of the homepage and inner pages, AND pinned a dark `#1E0404` bottom tab bar on mobile (`< 1024px`) that visually floated right across the middle of scrollable cards and screenshots!
   - **ABSOLUTE COLOR BOUNDARY LAW:** Deep temple maroon (`#1E0404`) belongs **STRICTLY** to: (a) ONE clean 64px top Navbar, (b) the Sanctum Hero at the very top of `/`, and (c) the Temple Footer at the very bottom of the page. **ALL body sections between Hero and Footer MUST remain warm cream/ivory (`#FFF8F0` alternating gently with `#FEF0DB` / `#FEF8EC`)**. On mobile (`390px`), use a light frosted warm-ivory bottom dock (`rgba(255,248,240,0.96)` + subtle `1px solid #F0E0C2` top border, dark crimson `#820E14` active icon/text) or a clean hamburger drawer — NEVER a black/dark-maroon slab floating across content!

2. **FATAL MISTAKE #2 — Cold Enterprise ERP Tables Instead of Warm Temple Patronage Cards:**
   - The previous UI rendered fractional Needs sets (`Set 1 of 3`, `Set 2 of 3`), Vrats, Patron wishes, and community groups inside boxy crimson-header spreadsheet tables. It felt like a municipal tax portal, not a sacred mandir.
   - Replace table grids everywhere on devotee-facing pages with tactile, serene **Devotional Cards & Bento Grids**: generous padding (`24px–32px`), warm `#FFFFFF` / `#FFF8F0` surfaces with hairline `1px solid #F0E0C2` sand borders, subtle `#C8A010` gold corner accents, soft hover lift, and clear visual storytelling. (Reserve dense tables ONLY inside `/admin` Sevak/Trustee operational queues.)

3. **FATAL MISTAKE #3 — Over-Crowded Double Chrome & Cluttered Hero Transition:**
   - Eliminate the stacked double top ticker bar. Render **ONE serene, translucent 64px top navbar** (`#1E0404` over hero, solid crisp ivory or rich `#1E0404` sticky blur on scroll) with a subtle inline `"● Sanctum Open · Aarti 7:00 PM CT"` live dot — never a scrolling neon ticker bar pushing the page down.

4. **FATAL MISTAKE #4 — Typography Misuse, Tiny Truncated `...` Labels & Unit Duplication:**
   - Never apply `Playfair Display` to long sentences, tight table cells, or tiny UI labels (it turns cramped and illegible).
   - Never truncate deity, festival, or seva names with `text-overflow: ellipsis` (`...`). Every name wraps naturally with breathing room.
   - Never duplicate values/units like `500 500` or nest pill-inside-pill tags.
   - **Locked 3-Font System (Google Fonts):**
     - `Playfair Display` (`700, 900, 400 italic`, `#820E14` on cream / `#FFF8F0` & `#ECC030` on hero): Section headings (`28px–44px`), hero headline, and concise 2–4 word display titles ONLY.
     - `Poppins` (`300, 400, 500, 600`, `15px–17px`, `line-height: 1.72`, `#1A0606` body / `#5C3020` muted): All body text, item names, descriptions, buttons, form controls, prices (`tabular-nums`), and dates.
     - `Noto Serif Devanagari` (`400, 600, 700`, `line-height: 1.9`, `letter-spacing: normal`): All Sanskrit shlokas, Devanagari deity names, and Indic translations so matras and shirorekha never clip.

5. **FATAL MISTAKE #5 — Dead Wireframe Feel Without Sacred Micro-Interactions:**
   - Replace generic `lucide-react` icon clutter inside decorative boxes with authentic sacred photography, subtle lotus/diya CSS warmth, interactive Sanctum Darshan rituals (light Akhanda Diya, ring temple Ghanta bell, shower marigold/lotus petals), smooth slide-over checkout/pledge drawers (no jarring full-page jumps), and an interactive Panchang month calendar.

======================================================================
SECTION B — EXACT BRAND DNA, COLOR TOKENS & INCLUDED IMAGES
======================================================================
### 1. Locked CSS Design Tokens (from `reference/srishaktitemple_original_live.html`)
```css
:root {
  --night: #1E0404;        /* Sanctum Hero, single Navbar, Footer ONLY */
  --night-soft: #2A0808;   /* Subtle hero gradient depth ONLY */
  --crimson: #BE1820;      /* Primary Seva/Donate CTA */
  --crimson-d: #820E14;    /* Primary headings & links on cream */
  --saffron: #D07018;      /* Warm spiritual highlight & active indicator */
  --gold: #C8A010;         /* Hairline sacred borders & Patron Tamrapatra accents */
  --gold-b: #ECC030;       /* Luminous accents on #1E0404 Hero/Footer */
  --gold-p: #F8E4A0;       /* Soft gold highlight */
  --cream: #FFF8F0;        /* Primary page background */
  --warm: #FEF0DB;         /* Alternating body band background */
  --ivory: #FEF8EC;        /* Secondary card tint */
  --sand: #F0E0C2;         /* Warm hairline dividers & card borders */
  --text: #1A0606;         /* Primary readable ink on cream */
  --textm: #5C3020;        /* Secondary readable warm brown ink */
  --parchment: #F4ECD8;    /* Matte zero-glare Aarti/Chalisa reading sheet */

  /* Two-Bucket Status Semantics */
  --fulfilled-ink: #166534;
  --fulfilled-bg: #ECF8F1;
  --fulfilled-border: #86EFAC;
  --reserved-ink: #92400E;
  --reserved-bg: #FEF3C7;
  --reserved-border: #FCD34D;
  --open-ink: #820E14;
  --open-bg: #FFF1F2;
  --open-border: #F0E0C2;
}
```

### 2. All 26 Real Temple Images Included in `public/assets/` (Use Exact Paths — ZERO Unsplash/Placeholder URLs!)
**Temple Shrines, Priest & Trustees (`public/assets/temple/`):**
- `/assets/temple/om-logo.png` — Official Temple Om Crest
- `/assets/temple/MAA_TRIPURA_SUNDARI.jpeg` — Presiding Deity (Maa Tripura Sundari / Rajarajeshwari)
- `/assets/temple/MAA_DURGA.jpeg` — Maa Durga
- `/assets/temple/MAA_LAKSHMI.jpeg` — Maa Maha Lakshmi
- `/assets/temple/ganesh.jpeg` — Sri Siddhi Vinayak (Ganesha)
- `/assets/temple/hanuman.jpeg` — Sri Panchmukhi / Sankat Mochan Hanuman
- `/assets/temple/radhakrishna.jpeg` — Sri Radha Krishna
- `/assets/temple/saraswati.jpeg` — Maa Saraswati
- `/assets/temple/narasimha.jpeg` — Sri Narasimha Swami (plus shrine cards for Sri Shiva Parivar, Navagraha Devatas, Sri Satyanarayana, Maa Annapurna, and Kartikeya/Bairava completing all 14 consecrated shrines)
- `/assets/temple/ram_darbar.jpeg` — Sri Ram Darbar
- `/assets/temple/khatu_shyam_ji.jpeg` — Baba Khatu Shyam Ji
- `/assets/temple/havan.jpg` — Sacred Havan / Agni Kund Ceremony
- `/assets/temple/suresh.jpeg` — Head Priest Pt. Suresh Acharya
- `/assets/temple/andy.jpeg` — Ananya Bhatnagar (President)
- `/assets/temple/sanjay_joshi.jpeg` — Sanjay Joshi (Vice President)
- `/assets/temple/sunita.jpeg` — Sunita Sharma (Director)
- `/assets/temple/sanjay_verma.jpeg` — Sanjay Verma (Secretary)
- `/assets/temple/kiran.jpeg` — Kiran (Treasurer)

**Sacred Editorial Illustrations (`public/assets/sacred/`):**
- `/assets/sacred/cover.jpg` — Grand Mandir Vision & Heritage Cover
- `/assets/sacred/four_gates.jpg` — Four Sacred Temple Gates / Seva Pillars
- `/assets/sacred/aarti_thali.jpg` — Evening Aarti Brass Thali & Lamps
- `/assets/sacred/annadanam.jpg` — Sunday Annadanam / Maha Prasad Seva
- `/assets/sacred/hands_diya.jpg` — Devotee Offering Clay Diya (Shakti Deep)
- `/assets/sacred/marble_lotus.jpg` — Garbha Griha Marble Lotus Relief
- `/assets/sacred/silver_seva.jpg` — Silver Kalash & Puja Vessels (Temple Needs)
- `/assets/sacred/divider_diyas.jpg` — Row of Glowing Clay Diyas

### 3. Sacred Temple Ground Truth (Must Match 100%)
- **Name:** Sri Shakti Temple (`श्री शक्ति मंदिर`) | 501(c)(3) Nonprofit Tax-Exempt · EIN `93-4027594`
- **Tagline:** *"Pray. Celebrate. Serve. Belong."* (`प्रार्थना · उत्सव · सेवा · परिवार`)
- **Address:** `1507 W Hebron Pkwy, Carrollton, TX 75010` (Open Daily: Mon–Fri `8:30 AM – 12:30 PM` & `5:30 PM – 8:30 PM`; Sat–Sun `8:30 AM – 8:30 PM` CT)
- **Head Priest:** Pt. Suresh Acharya · `+1 (940) 344-1128` · `Pt.suresh58@gmail.com`
- **Grand Inauguration & Prana Pratishtha:** **Saturday, December 19, 2026** (Carrollton, TX)

======================================================================
SECTION C — HOMEPAGE ARCHITECTURE & VIEWPORT SCROLL FLOW ("KYA KARNA HAI")
======================================================================
Design the Homepage (`/`) as an unforgettable, serene 7-band editorial journey with **zero dark bars shoved in the middle**:

### Top Navigation (ONE Clean 64px Header)
- Left: `om-logo.png` + `श्री शक्ति मंदिर` (`Sri Shakti Temple` · `Carrollton, TX`) + subtle live dot `"● Sanctum Open · Aarti 7:00 PM"`
- Center links (max 6 crisp links, responsive Sheet drawer on mobile): `Darshan & Live`, `Temple Needs`, `Seva & Patrons`, `Calendar`, `Pujas & Rentals`, `About & Portal`
- Right controls:
  - **8-Language Selector (`en, hi, gu, te, pa, mr, bn, ta`)** + **`अ / AA` Elder Large-Print Reading Toggle** (`18.5px`, `1.9` line-height, high contrast)
  - Primary Crimson-Gold CTA Button: **`Offer Seva / Donate`**

### Band 1 (Above the Fold Hero — `#1E0404` Sanctum Night) + Slim Ivory Panchang Transition Bar
- **Sanctum Hero:** Preserve the beloved spirit of `reference/srishaktitemple_original_live.html`: glowing 16-petal Shaktipeeth Trishul-Lotus Yantra ambient SVG behind three gracefully framed Presiding Deities (`MAA_DURGA.jpeg`, elevated central `MAA_TRIPURA_SUNDARI.jpeg`, `MAA_LAKSHMI.jpeg`), animated flickering Akhanda Jyoti diya, crisp headline *"Pray. Celebrate. Serve. Belong."* + Devi Mahatmyam Sanskrit shloka (`या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता...`), **"Prana Pratishtha · Dec 19, 2026"** milestone pill, and two clear hero actions: **`Explore Temple Needs`** and **`Watch Live Darshan`**.
- **Slim Warm-Ivory Panchang & Aarti Strip (Immediately Under Hero — `#FEF0DB` with `#F0E0C2` border):**
  - Displays today's **Carrollton, TX (`America/Chicago`) Panchang**: Vikram Samvat, Paksha & Tithi, Nakshatra, Today's Rahu Kaal, Morning Aarti (`8:30 AM`), Evening Sandhya Aarti (`7:00 PM`), and quick 1-click **"Open Full Panchang Calendar ->"**.

### Band 2 (First Scroll — Signature Unified Showcase on Warm Cream `#FFF8F0`):
**"Live Two-Bucket Temple Needs" + "Donor of the Month" Co-Winners**
Combine real-time transparency with instant interactive action in a balanced `8 + 4` column layout:
- **Left (`8 cols`): Interactive Two-Bucket Temple Needs Board (Filter: `All | Bucket 1: Sponsor by Money | Bucket 2: Sign Up to Drop Off Goods`)**
  - **Bucket 1 — Instant Money Equivalent (`BUCKET_1_MONEY`):**
    Shows exact temple need + exact cost breakdown + transparent dollar equivalent (e.g., *Garbha Griha Pure Cow Ghee & Camphor Supply — `$151`*, *Sunday Annadanam Rice & Lentils Bulk Supply — `$251`*, *Fresh Rose & Lotus Garland Alankar — `$101`*, *Brass Oil Lamp Refill Vessels (Pair) — `$85`*, *Sound System Wireless Priest Mic — `$320`*, *Chandi Path Saffron & Kumkum Kit — `$51`*).
    - Clicking **"Donate `$151` Now"** opens a smooth slide-over Payment Drawer (Stripe Card / Apple-Google Pay / Zelle / Zeffy / Demo Simulated, Gotra & Sankalp note, Anonymous toggle). Completing payment immediately flips that need card to **Emerald Green (`FULFILLED ✓` — "Donated by Sharma Family" or "Anonymous Devotee")**, increments live counters, and opens an instant printable **501(c)(3) Receipt (`CASH_501C3`, EIN `93-4027594`)**.
  - **Bucket 2 — Fractional Physical Dry Goods Sign-Up (`BUCKET_2_GOODS`):**
    Designed specifically so families uncomfortable giving money — or intimidated by buying a whole year's supply alone — can joyfully split bulk annual needs into approachable fractional sets!
    - Example Needs (each divided into clear visual progress sets `[Set 1] [Set 2] [Set 3]`):
      1. **36 Foaming Handwash Soaps (Annual Mandir Restrooms & Prasad Wash)** -> Split into `3 Sets of 12 Bottles`: **Set 1 of 3** (`FULFILLED ✓`), **Set 2 of 3** (`OPEN — Sign Up`), **Set 3 of 3** (`OPEN — Sign Up`).
      2. **48 Kitchen Paper Towel Rolls (Annadanam Hall)** -> Split into `4 Sets of 12 Rolls`: **Set 1** (`RESERVED — Due Dec 15`), **Set 2–4** (`OPEN`).
      3. **400 Biodegradable Prasad Plates & Spoons (Weekly packs)** -> Split into `4 Sets of 100`.
      4. **24 Liters Pure Mustard/Sesame Oil for Outer Diyas** -> Split into `4 Sets of 6L`.
      5. **4 Sets Clean Cotton Hand Towels & Garbha Griha Duster Cloths** -> Split into `4 Sets`.
    - Clicking **"Sign Up for Set 2 (12 Bottles)"** opens a warm **Physical Drop-Off Commitment Sheet** displaying: exact item spec, brand guidance, temple drop-off desk hours, and **Mandatory Due Date** (e.g. `Drop off by Tuesday, Dec 16, 2026`). Requires **Full Name, Mobile Phone, Email, Preferred Drop-off Date/Window**.
    - Submitting immediately flips that set chip/card to **Warm Amber (`RESERVED — Due Dec 16`)**, generates a unique **Temple Drop-Off Pass ID (`SST-XXXX`, e.g. `SST-4829`) + scannable QR badge**, and lets the user print/save it to show at the Carrollton Sevak Desk! (Per IRS Pub. 1771, money equivalent is NOT shown as a tax receipt on physical drop-offs — in-kind acknowledgement lists item description only upon desk check-in.)
- **Right (`4 cols`): "Donor of the Month" Dual-Track Spotlight & `$1,000+` Patron Gate**
  - Features two warm, gold-bordered cream cards (NEVER heavy dark slabs!):
    1. **Track A — Patron Pillar of the Month:** Honors top cumulative `$1,000+` patron family this month (with family tribute quote, blessing seal, & direct link to their `/patrons/:slug` Tamrapatra page).
    2. **Track B — Community Seva Champion of the Month:** Honors most consistent physical-goods / Shakti Deep volunteer family (honoring fair 3-month cooldown so new families shine each month!).
  - Includes CTA: **`Unlock Your $1,000+ Founding Patron Legacy Page ->`**

### Band 3 (Warm Ivory `#FEF0DB` — NO DARK MAROON BLOCK!):
**Shakti Deep `$1/Day` Collective Movement & Daily Sankalp Sponsorships**
- **Shakti Deep Recurring Cards:** Elegant warm-cream cards with sacred `hands_diya.jpg` photography for **`$1/Day` Akhanda Deep**, **`$5/Week` Flower Seva**, **`$11/Week` Annadanam Mitra** — showing real annual impact ("365 families at `$1/day` sustain 100% of daily temple operations") and 1-click Sankalp enrollment.
- **Yajman Sponsorship Tiers (`$51 Archana`, `$101 Pushpa Alankar`, `$151 Annadanam`, `$251 Chandi Havan`, `$501 Full-Day Yajman`, `$1,001+ Founding Patron`):** Includes date selector (tie to Family Birthday / Anniversary / Ekadashi), Gotra, and Nakshatra notes.

### Band 4 (Warm Cream `#FFF8F0`):
**14 Consecrated Shrines — Interactive Sacred Darshan Gallery**
- Grid of spacious vertical shrine cards using authentic `/assets/temple/*` photos for Presiding Deities & Sannidhis:
  1. Maa Tripura Sundari (Rajarajeshwari), 2. Maa Durga, 3. Maa Maha Lakshmi, 4. Maa Saraswati, 5. Sri Siddhi Vinayak (Ganesha), 6. Sri Hanuman, 7. Sri Ram Darbar, 8. Sri Radha Krishna, 9. Sri Narasimha Swami, 10. Baba Khatu Shyam Ji, 11. Sri Shiva Parivar, 12. Navagraha Devatas, 13. Sri Satyanarayana Swami, 14. Sri Kartikeya & Bhairava.
- Every card shows Devanagari name + English name (zero truncation!), primary mantra tagline, daily aarti/abhishekam time, and opens the full `/deities/:slug` shrine darshan + direct shrine Archana booking drawer.

### Band 5 (Warm Ivory `#FEF0DB`):
**Interactive Carrollton Mandir Calendar + Grand Opening Countdown + Daily Alankar Gallery**
- Interactive **Month Calendar Grid + Festival Filter** (`All | Ekadashi | Devi Vrats | Havan | Community`) featuring **Saturday, December 19, 2026 — Prana Pratishtha & Grand Inauguration**, Maha Shivaratri, Navratri, Chandi Havan Sundays, and Annadanam Saturdays.
- Clicking any event lets devotees **RSVP with Family Headcount + Prasad Preference**, save to **`.ics` Calendar File**, or sponsor the festival.
- Paired alongside a warm **Sanctum Alankar & Havan Photo Story** showcasing `havan.jpg`, `aarti_thali.jpg`, `annadanam.jpg`, `marble_lotus.jpg`, and `four_gates.jpg`.

### Band 6 (Warm Cream `#FFF8F0`):
**Meet Head Priest Pt. Suresh Acharya, 44 Temple & Home Pujas, Hall Rentals, 8-Language Bala Vihar & Board of Trustees**
- Warm priest welcome card featuring `suresh.jpeg` with direct Puaj/Vastu inquiry links (`+1 (940) 344-1128`), quick preview of At-Temple vs Home Pujas & Samagri Checklist (`/pujas`, `/puja-samagri`), Carrollton Hall Rentals (`/facilities-rental`), and Board of Trustees cards (`andy.jpeg`, `sanjay_joshi.jpeg`, `sunita.jpeg`, `sanjay_verma.jpeg`, `kiran.jpeg`) linked to `/governance` (IRS Pub. 1771 / 526 / 598 financial transparency).

### Band 7 (Footer — Deep Maroon `#1E0404`):
- Classic temple footer matching `srishaktitemple.org`: Om crest, address `1507 W Hebron Pkwy, Carrollton, TX 75010`, temple hours, 501(c)(3) EIN `93-4027594`, direct links across all pages, and multilingual disclaimer.

======================================================================
SECTION D — ALL COMPLETE MULTI-PAGE VIEWS & INTERACTIVE ROLES
======================================================================
Make EVERY route work cleanly via top-level client routing with zero placeholder dead links:
1. `/` — Sacred 7-Band Homepage above.
2. `/needs` — Full Two-Bucket Temple Needs Board (Category filter: `Cleanliness & Facility | Garbha Griha Puja | Annadanam Kitchen | Festival Setup`; Status filter: `Open | Reserved | Fulfilled`; interactive Bucket 1 Donate Drawer + Bucket 2 Multi-Set Fractional Signup + instant `SST-XXXX` QR Pass modal).
3. `/live` — Live Sanctum Darshan Stage + **Interactive Virtual Puja Bar** (Light Akhanda Diya with oil ripple, Ring Sanctum Ghanta Bell with WebAudio chime toggle, Shower Rose & Marigold Petals) + **Zero-Glare Matte Parchment (`#F4ECD8`) Reader** for *Sri Durga Chalisa*, *Lalita Sahasranama Excerpts*, and *Om Jai Jagadish Hare* / *Ambe Tu Hai Jagdambe Kali* in selectable **Devanagari / IAST Transliteration / English Meaning**.
4. `/patrons` & `/patrons/:slug` — Founding Patrons (`$1,000+`) Wall of Gratitude + Dedicated **Tamrapatra Legacy Pages** (e.g. `/patrons/sharma-family` for `$2,500` Patron): showcases golden Tamrapatra frame, family sankalp dedication (*"In loving memory of Shri Ramchandra & Smt. Kavita Sharma"*), optional Gotra display, pinned Temple Needs & Vrats wishlist where friends/relatives can sponsor items and automatically attribute blessing credit toward the family! Includes interactive **"Create / Preview Your $1,000+ Patron Page"** flow when donating `$1,000+`.
5. `/sponsorships` & `/donate` — Shakti Deep `$1/day`, Yajman Tiers, Special Fund Allocation (`Building Fund`, `Maha-Prasad Annadanam`, `Murti Prana Pratishtha`, `Temple Operations`), Employer Corporate Matching lookup hint, and instant 501(c)(3) tax receipt preview.
6. `/calendar` & `/events/:slug` — Interactive Carrollton `America/Chicago` Tithi/Festival Calendar + RSVP + downloadable `.ics` generator.
7. `/deities` & `/deities/:slug` — All 14 Shrines with detailed iconography, mantras, and direct shrine sponsorship.
8. `/pujas`, `/pujas/:slug`, & `/puja-samagri` — Complete catalog of authentic Vedic Pujas (Griha Pravesh, Satyanarayana Katha, Rudrabhishek, Chandi Havan, Namkaran, Vahan Puja, Shraddha) comparing **At-Temple vs Devotee Home Dakshina**, interactive **Printable Samagri Shopping Checklist**, and Pandit booking calendar.
9. `/facilities-rental` & `/programs` — Community Hall & Dining Hall overlap-aware availability inquiry + Youth Bala Vihar, Sanskrit, Yoga, and Senior Satsang registration.
10. `/gallery`, `/about`, `/governance` — Sacred Alankar gallery, Temple history & 501(c)(3) compliance (`EIN 93-4027594`, dual-custody cash controls, IRS Pub. 1771/526/598 notes).
11. `/portal` — Devotee Family Portal: view 501(c)(3) donation receipts, active `SST-XXXX` goods drop-off passes, booked Pujas, and **Saved Family Tithis / Anniversaries** (add Janma Nakshatra / Shraddha Tithi reminders with automatic sankalp prefill).
12. `/admin` — Operational Sevak Desk & Priest Console:
    - **Sevak Drop-Off Check-In:** Enter/scan unique **`SST-XXXX`** ID (pre-seed 3 sample `RESERVED` passes so reviewers can test immediately!) -> Inspect items & condition -> Click **"Verify Physical Drop-Off & Fulfill"** -> Flips Bucket 2 Set from **Amber `RESERVED` -> Emerald Green `FULFILLED ✓`** and generates IRS-compliant `IN_KIND_GOODS_ACK` letter (itemized quantities/description ONLY, **strictly `$0` / omitted dollar valuation** per IRS Pub. 1771!).
    - **Head Priest Morning Sankalp List:** Printable daily list of all paid Archana/Abhishekam/Annadanam sponsors' names, Gotras, Nakshatras, and family wishes for today.
    - **Donor of the Month Selector & Live Sanctum Status Editor:** Override open/closed status or evening announcement & approve this month's Dual-Track Co-Winners.

### Demo Persona Switcher & Plug-and-Play Backend Contract
- Place a compact collapsible **"🕉️ Demo Role"** pill in the **bottom-right corner** (ONLY 1 small floating button when collapsed — never a dark bottom bar!) to switch between `Devotee Guest`, `Sharma Family ($2,500 Patron)`, `Sevak Desk Volunteer`, `Pt. Suresh Acharya (Head Priest)`, and `Board Trustee`.
- Route ALL data fetches and state mutations through **`src/services/templeApiAdapter.ts`** with strict TypeScript interfaces and integer **`amountCents`** matching the attached PostgreSQL API endpoints:
  - `POST /api/needs/fund`, `POST /api/needs/pledge`, `POST /api/donate`
  - `POST /api/events/rsvp`, `POST /api/pujas/book`, `POST /api/facilities/book`, `POST /api/programs/enroll`
  - `POST /api/live/offering`, `POST /api/portal/tithis`
  - `POST /api/admin/needs-checkin`, `POST /api/admin/spotlight`, `POST /api/admin/ticker`
  - `GET /api/calendar/ics`
- Seed `MockTempleApiAdapter` in-memory with rich, realistic DFW/Carrollton sample data (all 14 deities, 12+ Bucket 1 & Bucket 2 Needs including fractional `36 Handwash Soaps -> 3x12` & `48 Kitchen Towels -> 4x12`, 3 active `SST-XXXX` pledges ready for Admin check-in, 4 `$1,000+` Patron pages, 18 calendar events including Dec 19, 2026 Grand Opening, and 12+ authentic Pujas with Samagri checklists) so every button, drawer, status flip, receipt, and search filter works 100% live out of the box.

======================================================================
SECTION E — NON-NEGOTIABLE DESIGN & CODE QUALITY BAR
======================================================================
1. Strictly inspect `desktop (1440px)` and `mobile (390px)` responsiveness — zero horizontal overflow, zero `...` truncation on deity/need titles, zero dark maroon slabs or bars in the middle of warm cream pages.
2. All `8` languages (`en, hi, gu, te, pa, mr, bn, ta`) must cleanly localize key navigation, hero tagline, section headers, and status badges (`Open / Reserved / Fulfilled`), plus `AA` Elder Mode must noticeably boost typography scale and spacing for senior devotees.
3. No fake "coming soon" stubs — every single flow above must be stateful and interactive.

Build this warm, timeless, agency-grade Sri Shakti Temple web platform now.
```
