# Sri Shakti Temple — PostgreSQL 16 Schema & "Donor of the Month" Discovery Engine Specification

**Verified Migrations:**
- [0001_sri_shakti_platform.up.sql](file:///Users/ajayagrawal/Documents/projects/shakti/migrations/0001_sri_shakti_platform.up.sql) (**52 base tables, 2 analytical views**)
- [0001_sri_shakti_platform.down.sql](file:///Users/ajayagrawal/Documents/projects/shakti/migrations/0001_sri_shakti_platform.down.sql) (Verified `0` tables left on rollback)
- **Live DB Status:** Created and migrated cleanly on **both** local PostgreSQL (`sri_shakti_temple`) and **`VPS3` (`shrutam-live` / `2.25.146.97`) PostgreSQL 16.16 (`sri_shakti_temple`)**.

---

## 1. Entity-Relationship Overview

```mermaid
erDiagram
    locales ||--o{ ui_translations : translates_chrome
    locales ||--o{ entity_translations : translates_content
    users ||--o{ user_roles : has_rbac
    users ||--o{ families : leads_household
    families ||--o{ family_members : includes
    families ||--o{ family_tithis : tracks_lunar_dates
    families ||--o| patron_profiles : unlocks_at_1000_plus

    events ||--o{ events : parent_festival_days
    events ||--o{ event_schedule_items : hourly_rituals
    events ||--o{ event_sponsorship_packages : yajman_tiers
    events ||--o{ event_rsvps : captures_guests

    temple_needs ||--o{ temple_need_sets : split_into_sets
    temple_need_sets ||--o{ need_pledges : unique_active_lock
    patron_profiles ||--o{ patron_wishlist_pins : pins_open_sets

    families ||--o{ donations : immutable_ledger
    funds ||--o{ donations : designates
    patron_profiles ||--o{ donations : p2p_attribution
    donations ||--o| tax_receipts : cash_receipt
    need_pledges ||--o| tax_receipts : in_kind_receipt

    families ||--o{ seva_spotlights : donor_of_month
```

---

## 2. Database Engineering Invariants (Built Into DDL)

1. **Zero Hardcoding Across All 8 Languages:**
   - `site_settings`, `navigation_items`, `cms_pages`, `cms_blocks`, `ticker_announcements`, `ui_translations`, and `entity_translations` store 100% of page text, menus, banners, and translations in PostgreSQL.
2. **Timezone & Money Precision:**
   - Every timestamp is `TIMESTAMPTZ` stored in **UTC** and rendered in `America/Chicago` (`MarketZone.US_CENTRAL`).
   - Every dollar value is stored as integer cents (`BIGINT` `amount_cents`) — zero floating-point rounding drift.
3. **Concurrency-Safe Bucket-2 Needs (`idx_one_active_pledge_per_set`):**
   - `CREATE UNIQUE INDEX idx_one_active_pledge_per_set ON need_pledges(need_set_id) WHERE pledge_status IN ('PLEDGED', 'FULFILLED');`
   - Guarantees two devotees cannot claim *Handwash Soap — Set 2* at the same millisecond, while allowing the slot to be reclaimed if `RELEASED_EXPIRED` after `Due Date + 3 grace days`.
4. **Conflict-Free Hall / Chowki Rental (`btree_gist`):**
   - `facility_bookings` enforces `EXCLUDE USING gist (space_id WITH =, tstzrange(starts_at, ends_at) WITH &&) WHERE (status = 'CONFIRMED')` so double-booked weddings or Mata ki Chowkis are impossible at the database level.
5. **IRS 501(c)(3) & Cash Hundi Audit Constraints:**
   - `donations` enforces a **2-person counter check** whenever `payment_method = 'CASH_HUNDI'` (`cash_counted_by_user_1 <> cash_counted_by_user_2`).
   - `tax_receipts` enforces that `IN_KIND_GOODS_ACK` receipts (Bucket 2 goods) have **`gross_amount_cents IS NULL`** and a non-empty `in_kind_items_description`, so the temple never improperly assigns a dollar valuation to physical goods.

---

## 3. Broad Domain Coverage (52 Tables Across 8 Groups)

| Group | Tables | Key Capabilities |
| :--- | :--- | :--- |
| **1. Zero-Hardcoding & `i18n`** | `locales`, `site_settings`, `navigation_items`, `cms_pages`, `cms_blocks`, `ui_translations`, `entity_translations`, `ticker_announcements` | 8+ languages (`en, hi, gu, te, pa, mr, bn, ta`), header Daily Pulse Ribbon, zero static strings in code |
| **2. Identity, Household CRM & Tithi Vault** | `users`, `user_roles`, `auth_sessions`, `otp_challenges`, `families`, `family_members`, `family_tithis` | 7 RBAC roles (`SEVAK_DESK`, `PRIEST`, `TREASURER`, etc.), OTP/Passkey sessions, Gotra/Nakshatra, annual Hindu Tithi reminders |
| **3. Deities, Live Darshan & Daily Gallery** | `deities`, `aarti_stotras`, `darshan_schedules`, `darshan_exceptions`, `live_streams`, `virtual_offerings`, `daily_darshan_posts`, `media_gallery_items` | 14 shrines, synchronized 3-script Aarti lyrics, 24×7 Akhanda Jyoti / Live Aarti switch, virtual diya counter, Daily Morning Shringar gallery |
| **4. Broad Calendar & Texas Panchang** | `panchang_days`, `events`, `event_schedule_items`, `event_sponsorship_packages`, `event_rsvps`, `volunteer_opportunities`, `volunteer_logs` | Multi-day parent/child events (9 nights of Navratri), RFC-5545 recurring weekly satsangs/Jagrans, Carrollton TX Panchang, RSVP & Volunteer hours |
| **5. Pujas, Programs & Facilities** | `puja_services`, `puja_samagri_items`, `puja_bookings`, `programs`, `program_enrollments`, `facility_spaces`, `facility_bookings` | Online Temple/Home/Video/Car Puja booking, Samagri checklists, 8-lang Gurukul/Yoga signups, `btree_gist` hall rental |
| **6. Donor Ledger & Two-Bucket Needs** | `funds`, `donation_tiers`, `capital_sponsorship_items`, `recurring_subscriptions`, `multi_year_pledges`, `donations`, `sponsorship_date_bookings`, `temple_needs`, `temple_need_sets`, `need_pledges`, `tax_receipts` | 13-rung ladder, Shakti Deep (`$1/day`), 3–5 yr pledges, Four Veda Gateways/Marble Sq-Ft, Yajman date-picker, Bucket 1 & Bucket 2 (`SST-XXXX`), IRS receipts |
| **7. `$1,000+` Patrons & Business Partners** | `patron_profiles`, `patron_wishlist_pins`, `business_seva_partners`, `seva_spotlights` | Digital Tamrapatra `/patrons/[slug]`, pinned Family Seva Wishlists, IRS Pub. 598 verified business partners, published monthly spotlights |

---

## 4. How the Automated "Donor / Seva Spotlight of the Month" Engine Works

Instead of a manual guess or a pure "biggest check wins" leaderboard, two live PostgreSQL analytical views compute and rank monthly honorees transparently:

1. **`v_family_giving_360`:** Aggregates each household's real-time impact across **6 dimensions**:
   - `lifetime_donated_cents` + `open_pledged_cents` → sets `is_patron_1000_eligible = TRUE` at **\$1,000+** (`100000` cents), automatically unlocking a draft `/patrons/[slug]` Digital Tamrapatra page!
   - `current_month_donated_cents` (in `America/Chicago` calendar month)
   - `active_recurring_streak_months` (*Shakti Deep* `$1/day` continuity)
   - `current_month_goods_count` (verified Bucket-2 drop-offs like Handwash Soap sets!)
   - `p2p_referred_cents` (donations from friends/family via a Patron's wishlist link)
   - `current_month_volunteer_hours` (verified hours from `volunteer_logs`)
2. **`v_donor_of_month_candidates`:**
   - **Splits into 2 Fair Tracks:**
     - **Track 1 (`PATRON_PILLAR`):** `$1,000+` founding/patron families (`is_patron_1000_eligible = TRUE`).
     - **Track 2 (`COMMUNITY_SEVA_CHAMPION`):** Everyday families, Bucket-2 goods helpers, recurring sustainers, and volunteers.
   - **Composite Seva Score Formula:**
     `Monthly Dollars ($1 = 1 pt) + Bucket-2 Goods Sets Fulfilled (× 75 pts) + Recurring Streak Months (× 25 pts) + P2P Wishlist Dollars Referred (× 0.5 pt) + Verified Volunteer Hours (× 40 pts)`
   - **Built-In Privacy & Fairness Guards:** Automatically excludes families with `default_anonymous = TRUE` and enforces a **12-month cooldown** (`last_featured_spotlight_month` check) so new families get honored every month.
   - **Admin Curation (`/admin/patrons`):** Board/Admin views the top ranked candidates in each track with 1-click **"Publish This Month's Spotlight"** (writing a snapshot row into `seva_spotlights`) or overrides manually when appropriate.
