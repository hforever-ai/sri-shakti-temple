-- 0001_sri_shakti_platform.up.sql
-- Sri Shakti Temple (Carrollton, TX) — Full Operational PostgreSQL 16 Schema
-- All timestamps stored in UTC (TIMESTAMPTZ); rendered in America/Chicago.
-- All currency amounts stored as integer cents (BIGINT).

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- ============================================================================
-- 1. CORE LOCALES, IDENTITY & RBAC
-- ============================================================================

CREATE TABLE IF NOT EXISTS locales (
    code TEXT PRIMARY KEY,
    native_label TEXT NOT NULL,
    english_label TEXT NOT NULL,
    script_code TEXT NOT NULL,
    line_height_multiplier NUMERIC(3,2) NOT NULL DEFAULT 1.75,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT NOT NULL,
    phone_e164 TEXT,
    password_hash TEXT,
    full_name TEXT NOT NULL,
    preferred_locale TEXT NOT NULL DEFAULT 'en' REFERENCES locales(code),
    reading_profile TEXT NOT NULL DEFAULT 'standard'
        CHECK (reading_profile IN ('standard', 'elder-darshan')),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower ON users (LOWER(email));
CREATE INDEX IF NOT EXISTS idx_users_phone ON users (phone_e164) WHERE phone_e164 IS NOT NULL;

CREATE TABLE IF NOT EXISTS user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_code TEXT NOT NULL CHECK (
        role_code IN (
            'DEVOTEE', 'VOLUNTEER', 'SEVAK_DESK',
            'PRIEST', 'TREASURER', 'BOARD_TRUSTEE', 'SUPER_ADMIN'
        )
    ),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, role_code)
);

CREATE TABLE IF NOT EXISTS auth_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash TEXT NOT NULL UNIQUE,
    user_agent TEXT,
    ip_address TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auth_sessions_user ON auth_sessions(user_id, expires_at);

CREATE TABLE IF NOT EXISTS otp_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email_or_phone TEXT NOT NULL,
    channel TEXT NOT NULL CHECK (channel IN ('EMAIL_OTP', 'MAGIC_LINK', 'SMS_OTP')),
    code_hash TEXT NOT NULL,
    attempts_count INTEGER NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ NOT NULL,
    consumed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. ZERO-HARDCODING CMS, NAVIGATION, 8-LANGUAGE I18N & DAILY PULSE TICKER
-- ============================================================================

CREATE TABLE IF NOT EXISTS site_settings (
    setting_key TEXT PRIMARY KEY,
    value_json JSONB NOT NULL,
    category TEXT NOT NULL DEFAULT 'GENERAL',
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    updated_by UUID REFERENCES users(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS navigation_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    menu_location TEXT NOT NULL CHECK (
        menu_location IN ('HEADER', 'MOBILE_TAB', 'DRAWER', 'FOOTER')
    ),
    parent_id UUID REFERENCES navigation_items(id) ON DELETE CASCADE,
    route_path TEXT NOT NULL,
    icon_name TEXT,
    badge_type TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE INDEX IF NOT EXISTS idx_nav_loc_order ON navigation_items(menu_location, sort_order) WHERE is_active;

CREATE TABLE IF NOT EXISTS cms_pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    page_template TEXT NOT NULL DEFAULT 'STANDARD',
    og_image_url TEXT,
    schema_type TEXT NOT NULL DEFAULT 'WebPage',
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cms_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id UUID NOT NULL REFERENCES cms_pages(id) ON DELETE CASCADE,
    block_key TEXT NOT NULL,
    block_type TEXT NOT NULL,
    config_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE (page_id, block_key)
);

CREATE TABLE IF NOT EXISTS ui_translations (
    namespace TEXT NOT NULL,
    translation_key TEXT NOT NULL,
    locale_code TEXT NOT NULL REFERENCES locales(code) ON DELETE CASCADE,
    translated_text TEXT NOT NULL,
    is_verified BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (namespace, translation_key, locale_code)
);

CREATE TABLE IF NOT EXISTS entity_translations (
    entity_type TEXT NOT NULL,
    entity_id UUID NOT NULL,
    locale_code TEXT NOT NULL REFERENCES locales(code) ON DELETE CASCADE,
    field_name TEXT NOT NULL,
    translated_text TEXT NOT NULL,
    is_human_verified BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (entity_type, entity_id, locale_code, field_name)
);

CREATE INDEX IF NOT EXISTS idx_entity_tr_lookup
    ON entity_translations(entity_type, locale_code, entity_id);

CREATE TABLE IF NOT EXISTS ticker_announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge_type TEXT NOT NULL CHECK (
        badge_type IN ('STATUS', 'FESTIVAL', 'YAJMAN', 'URGENT_NEED', 'ALERT')
    ),
    link_path TEXT,
    priority INTEGER NOT NULL DEFAULT 10,
    starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    ends_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 3. DEVOTEE HOUSEHOLD CRM & FAMILY TITHI VAULT
-- ============================================================================

CREATE TABLE IF NOT EXISTS families (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    primary_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    family_display_name TEXT NOT NULL,
    gotra TEXT,
    nakshatra TEXT,
    rashi TEXT,
    native_place TEXT,
    address_line1 TEXT,
    city TEXT,
    state_code TEXT,
    postal_code TEXT,
    country_code CHAR(2) NOT NULL DEFAULT 'US',
    whatsapp_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
    email_opt_in BOOLEAN NOT NULL DEFAULT TRUE,
    default_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_families_user ON families(primary_user_id);

CREATE TABLE IF NOT EXISTS family_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    full_name TEXT NOT NULL,
    relationship TEXT NOT NULL CHECK (
        relationship IN ('SELF', 'SPOUSE', 'CHILD', 'PARENT', 'ELDER', 'OTHER')
    ),
    nakshatra TEXT,
    rashi TEXT,
    birth_month SMALLINT CHECK (birth_month BETWEEN 1 AND 12),
    birth_day SMALLINT CHECK (birth_day BETWEEN 1 AND 31),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS family_tithis (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    honoree_name TEXT NOT NULL,
    occasion_type TEXT NOT NULL CHECK (
        occasion_type IN ('BIRTHDAY', 'ANNIVERSARY', 'SHRADDH', 'SANKALP')
    ),
    hindu_month TEXT NOT NULL,
    paksha TEXT NOT NULL CHECK (paksha IN ('SHUKLA', 'KRISHNA')),
    tithi_number SMALLINT NOT NULL CHECK (tithi_number BETWEEN 1 AND 15),
    next_gregorian_date DATE,
    auto_remind_days_before INTEGER NOT NULL DEFAULT 7,
    last_reminded_year INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_family_tithis_next ON family_tithis(next_gregorian_date);

-- ============================================================================
-- 4. SANCTUM SHRINES, AARTI SANGRAH & DARSHAN TIMINGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS deities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    mool_mantra_devanagari TEXT NOT NULL,
    mool_mantra_iast TEXT NOT NULL,
    mantra_audio_url TEXT,
    auspicious_weekdays SMALLINT[] NOT NULL DEFAULT '{}',
    primary_image_url TEXT NOT NULL,
    is_featured_triad BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS aarti_stotras (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    deity_id UUID REFERENCES deities(id) ON DELETE SET NULL,
    category TEXT NOT NULL CHECK (category IN ('AARTI', 'CHALISA', 'STOTRAM', 'MANTRA')),
    script_devanagari TEXT NOT NULL,
    script_roman TEXT NOT NULL,
    audio_url TEXT,
    sync_cue_json JSONB,
    recited_weekdays SMALLINT[] NOT NULL DEFAULT '{}',
    recited_time_local TIME,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS darshan_schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    session_label TEXT NOT NULL,
    opens_at_local TIME NOT NULL,
    closes_at_local TIME NOT NULL,
    aarti_time_local TIME,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS darshan_exceptions (
    exception_date DATE PRIMARY KEY,
    opens_at_local TIME,
    closes_at_local TIME,
    is_closed_all_day BOOLEAN NOT NULL DEFAULT FALSE,
    reason_key TEXT
);

-- ============================================================================
-- 5. CARROLLTON TEXAS PANCHANG & BROAD MULTI-LAYER EVENT CALENDAR
-- ============================================================================

CREATE TABLE IF NOT EXISTS panchang_days (
    panchang_date DATE PRIMARY KEY,
    vikram_samvat INTEGER NOT NULL,
    lunar_month_purnimanta TEXT NOT NULL,
    lunar_month_amanta TEXT NOT NULL,
    paksha TEXT NOT NULL CHECK (paksha IN ('SHUKLA', 'KRISHNA')),
    tithi_name TEXT NOT NULL,
    tithi_number SMALLINT NOT NULL CHECK (tithi_number BETWEEN 1 AND 30),
    tithi_ends_at TIMESTAMPTZ,
    nakshatra_name TEXT NOT NULL,
    nakshatra_ends_at TIMESTAMPTZ,
    sunrise_at TIMESTAMPTZ NOT NULL,
    sunset_at TIMESTAMPTZ NOT NULL,
    moonrise_at TIMESTAMPTZ,
    rahu_kaalam_start TIMESTAMPTZ,
    rahu_kaalam_end TIMESTAMPTZ,
    abhijit_start TIMESTAMPTZ,
    abhijit_end TIMESTAMPTZ,
    is_ekadashi BOOLEAN NOT NULL DEFAULT FALSE,
    ekadashi_name TEXT,
    is_pradosh BOOLEAN NOT NULL DEFAULT FALSE,
    is_purnima BOOLEAN NOT NULL DEFAULT FALSE,
    is_amavasya BOOLEAN NOT NULL DEFAULT FALSE,
    is_sankashti BOOLEAN NOT NULL DEFAULT FALSE,
    is_masik_durgashtami BOOLEAN NOT NULL DEFAULT FALSE,
    is_masik_shivratri BOOLEAN NOT NULL DEFAULT FALSE,
    is_priest_verified BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    parent_event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL CHECK (
        event_type IN (
            'MAJOR_UTSAV', 'NITYA_PUJA', 'WEEKLY_SATSANG', 'BHAGWATI_JAGRAN',
            'MATA_KI_CHOWKI', 'VRAT_OBSERVANCE', 'GURUKUL_CLASS', 'YOGA_WELLNESS',
            'HEALTH_CAMP', 'YOUTH_MIXER', 'SENIOR_SANGAM', 'COMMUNITY_SEVA'
        )
    ),
    deity_id UUID REFERENCES deities(id) ON DELETE SET NULL,
    recurrence_rrule TEXT,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    iana_timezone TEXT NOT NULL DEFAULT 'America/Chicago',
    campus_zone TEXT NOT NULL DEFAULT 'MAIN_MANDIR',
    banner_image_url TEXT,
    livestream_url TEXT,
    rsvp_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    max_capacity INTEGER,
    prasad_served BOOLEAN NOT NULL DEFAULT FALSE,
    is_major_red_highlight BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'PUBLISHED'
        CHECK (status IN ('DRAFT', 'PUBLISHED', 'COMPLETED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (ends_at >= starts_at)
);

CREATE INDEX IF NOT EXISTS idx_events_window ON events(starts_at, ends_at) WHERE status = 'PUBLISHED';
CREATE INDEX IF NOT EXISTS idx_events_parent ON events(parent_event_id) WHERE parent_event_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS event_schedule_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ,
    ritual_code TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS event_sponsorship_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    tier_code TEXT NOT NULL,
    amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
    max_slots INTEGER,
    claimed_slots INTEGER NOT NULL DEFAULT 0,
    includes_sankalp BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS event_rsvps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    guest_name TEXT NOT NULL,
    guest_email TEXT NOT NULL,
    guest_phone TEXT NOT NULL,
    adults_count INTEGER NOT NULL DEFAULT 1 CHECK (adults_count >= 0),
    children_count INTEGER NOT NULL DEFAULT 0 CHECK (children_count >= 0),
    seniors_count INTEGER NOT NULL DEFAULT 0 CHECK (seniors_count >= 0),
    wheelchair_needed BOOLEAN NOT NULL DEFAULT FALSE,
    wants_volunteer BOOLEAN NOT NULL DEFAULT FALSE,
    checkin_code TEXT NOT NULL UNIQUE,
    checked_in_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_event_rsvps_event ON event_rsvps(event_id, created_at);

-- ============================================================================
-- 6. LIVE DARSHAN, VIRTUAL OFFERINGS, DAILY ALANKAR, GALLERY & VOLUNTEERS
-- ============================================================================

CREATE TABLE IF NOT EXISTS live_streams (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    stream_mode TEXT NOT NULL CHECK (
        stream_mode IN ('LIVE_BROADCAST', 'AKHANDA_JYOTI_24X7', 'OFFLINE')
    ),
    provider TEXT NOT NULL CHECK (provider IN ('YOUTUBE', 'CLOUDFLARE_HLS', 'MP4_LOOP')),
    embed_or_hls_url TEXT NOT NULL,
    poster_image_url TEXT NOT NULL,
    is_live_now BOOLEAN NOT NULL DEFAULT FALSE,
    active_event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS virtual_offerings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    offering_type TEXT NOT NULL CHECK (offering_type IN ('DIYA', 'BELL', 'FLOWER')),
    devotee_display_name TEXT,
    city TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_virtual_offerings_recent ON virtual_offerings(created_at DESC);

CREATE TABLE IF NOT EXISTS daily_darshan_posts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    darshan_date DATE NOT NULL UNIQUE,
    deity_id UUID REFERENCES deities(id) ON DELETE SET NULL,
    hero_image_url TEXT NOT NULL,
    extra_images_json JSONB NOT NULL DEFAULT '[]'::jsonb,
    alankar_theme TEXT,
    yajman_family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    published_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    whatsapp_shared_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_gallery_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    album_category TEXT NOT NULL CHECK (
        album_category IN (
            'DAILY_ALANKAR', 'AARTI_JAGRAN', 'ANNADANAM',
            'GURUKUL_YOUTH', 'CONSTRUCTION_JOURNEY', 'FESTIVALS'
        )
    ),
    media_type TEXT NOT NULL CHECK (media_type IN ('IMAGE', 'VIDEO_REEL')),
    media_url TEXT NOT NULL,
    thumbnail_url TEXT,
    aspect_ratio TEXT NOT NULL DEFAULT '4:3' CHECK (aspect_ratio IN ('16:9', '4:3', '1:1', '9:16')),
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    is_featured_homepage BOOLEAN NOT NULL DEFAULT FALSE,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_gallery_cat ON media_gallery_items(album_category, captured_at DESC);

CREATE TABLE IF NOT EXISTS volunteer_opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    seva_area TEXT NOT NULL CHECK (
        seva_area IN ('ANNADANAM', 'GURUKUL', 'DECORATION', 'PARKING', 'MEDIA', 'SEVA_DESK', 'OTHER')
    ),
    slots_needed INTEGER NOT NULL DEFAULT 5,
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS volunteer_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    event_id UUID REFERENCES events(id) ON DELETE SET NULL,
    seva_area TEXT NOT NULL,
    minutes_logged INTEGER NOT NULL CHECK (minutes_logged > 0),
    service_date DATE NOT NULL,
    verified_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_volunteer_logs_family ON volunteer_logs(family_id, service_date DESC);

-- ============================================================================
-- 7. PUJA SERVICES, SAMAGRI, PROGRAMS & CONFLICT-FREE FACILITY RENTALS
-- ============================================================================

CREATE TABLE IF NOT EXISTS puja_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    service_category TEXT NOT NULL CHECK (
        service_category IN (
            'HAVAN_YAGYA', 'ABHISHEK_ARCHANA', 'SAMSKARA',
            'VAHANA_CAR_PUJA', 'CHOWKI_JAGRAN', 'ASTROLOGY_CONSULT'
        )
    ),
    location_modes TEXT[] NOT NULL DEFAULT ARRAY['AT_TEMPLE'],
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    suggested_dakshina_cents BIGINT NOT NULL DEFAULT 0 CHECK (suggested_dakshina_cents >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS puja_samagri_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    puja_service_id UUID NOT NULL REFERENCES puja_services(id) ON DELETE CASCADE,
    quantity_label TEXT NOT NULL,
    provided_by_temple BOOLEAN NOT NULL DEFAULT FALSE,
    in_puja_shop_kit BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS programs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    program_type TEXT NOT NULL CHECK (
        program_type IN ('GURUKUL_LANGUAGE', 'BAL_VIKAS', 'YOGA', 'DHYAN_JAPA', 'KATHAK', 'HEALTH_CAMP')
    ),
    schedule_summary TEXT NOT NULL,
    instructor_name TEXT,
    fee_cents BIGINT NOT NULL DEFAULT 0 CHECK (fee_cents >= 0),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS program_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    program_id UUID NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    participant_name TEXT NOT NULL,
    participant_age_group TEXT NOT NULL,
    language_track TEXT,
    contact_email TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'WAITLIST', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS facility_spaces (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    sqft_approx INTEGER,
    max_capacity INTEGER NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS facility_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    space_id UUID NOT NULL REFERENCES facility_spaces(id) ON DELETE RESTRICT,
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    event_title TEXT NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    expected_guests INTEGER NOT NULL,
    contact_name TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'REQUESTED'
        CHECK (status IN ('REQUESTED', 'CONFIRMED', 'COMPLETED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (ends_at > starts_at),
    EXCLUDE USING gist (
        space_id WITH =,
        tstzrange(starts_at, ends_at) WITH &&
    ) WHERE (status = 'CONFIRMED')
);

-- ============================================================================
-- 8. FUNDS, PATRONS ($1,000+), TWO-BUCKET NEEDS, LEDGER & DONOR OF THE MONTH
-- ============================================================================

CREATE TABLE IF NOT EXISTS funds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    target_amount_cents BIGINT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS donation_tiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    tier_group TEXT NOT NULL CHECK (
        tier_group IN ('ANNUAL_MEMBERSHIP', 'FOUNDING_PATRON', 'DAILY_SEVA_LADDER', 'RECURRING_LIFELINE')
    ),
    amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
    billing_interval TEXT NOT NULL DEFAULT 'ONE_TIME'
        CHECK (billing_interval IN ('ONE_TIME', 'DAILY', 'MONTHLY', 'YEARLY')),
    plaque_max_names INTEGER NOT NULL DEFAULT 1,
    plaque_max_chars INTEGER NOT NULL DEFAULT 36,
    fair_market_benefit_cents BIGINT NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS capital_sponsorship_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    item_category TEXT NOT NULL CHECK (
        item_category IN ('VEDA_GATE', 'MURTI_PRATISHTHA', 'MARBLE_SQFT', 'SILVER_VESSEL', 'NAVRATRI_POSHAAK')
    ),
    total_units INTEGER NOT NULL CHECK (total_units > 0),
    claimed_units INTEGER NOT NULL DEFAULT 0 CHECK (claimed_units >= 0 AND claimed_units <= total_units),
    unit_amount_cents BIGINT NOT NULL CHECK (unit_amount_cents > 0),
    plaque_max_chars INTEGER NOT NULL DEFAULT 36,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS patron_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL UNIQUE REFERENCES families(id) ON DELETE CASCADE,
    slug TEXT NOT NULL UNIQUE,
    tier_code TEXT NOT NULL CHECK (
        tier_code IN ('SANRAKSHAK_1101', 'SHAKTI_STAMBH_5101', 'AAJIVAN_11001', 'MAIN_FOUNDER_25001')
    ),
    display_title TEXT NOT NULL,
    honoree_dedication TEXT,
    native_roots TEXT,
    family_blessing_note TEXT,
    show_gotra BOOLEAN NOT NULL DEFAULT FALSE,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    qr_wall_code TEXT UNIQUE,
    approval_status TEXT NOT NULL DEFAULT 'AUTO_UNLOCKED_DRAFT'
        CHECK (approval_status IN ('AUTO_UNLOCKED_DRAFT', 'PENDING_APPROVAL', 'PUBLISHED', 'HIDDEN')),
    approved_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patron_profiles_pub ON patron_profiles(approval_status, tier_code);

CREATE TABLE IF NOT EXISTS recurring_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    fund_id UUID NOT NULL REFERENCES funds(id),
    amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
    interval_unit TEXT NOT NULL CHECK (interval_unit IN ('DAY', 'MONTH', 'QUARTER', 'YEAR')),
    provider TEXT NOT NULL,
    external_sub_id TEXT UNIQUE,
    started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    consecutive_months_active INTEGER NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PAUSED', 'CANCELLED'))
);

CREATE TABLE IF NOT EXISTS multi_year_pledges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    family_id UUID NOT NULL REFERENCES families(id) ON DELETE CASCADE,
    fund_id UUID NOT NULL REFERENCES funds(id),
    tier_id UUID REFERENCES donation_tiers(id),
    total_pledged_cents BIGINT NOT NULL CHECK (total_pledged_cents > 0),
    paid_to_date_cents BIGINT NOT NULL DEFAULT 0 CHECK (paid_to_date_cents >= 0),
    installment_count INTEGER NOT NULL DEFAULT 36,
    start_date DATE NOT NULL,
    target_end_date DATE NOT NULL,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'FULFILLED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    donation_ref TEXT NOT NULL UNIQUE,
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    fund_id UUID NOT NULL REFERENCES funds(id),
    tier_id UUID REFERENCES donation_tiers(id),
    pledge_id UUID REFERENCES multi_year_pledges(id),
    subscription_id UUID REFERENCES recurring_subscriptions(id),
    event_sponsorship_id UUID REFERENCES event_sponsorship_packages(id),
    capital_item_id UUID REFERENCES capital_sponsorship_items(id),
    attributed_patron_profile_id UUID REFERENCES patron_profiles(id) ON DELETE SET NULL,
    amount_cents BIGINT NOT NULL CHECK (amount_cents > 0),
    currency CHAR(3) NOT NULL DEFAULT 'USD',
    payment_method TEXT NOT NULL CHECK (
        payment_method IN (
            'ZEFFY', 'STRIPE_CARD', 'APPLE_GOOGLE_PAY', 'ZELLE',
            'CHECK', 'CASH_HUNDI', 'WIRE', 'STOCK_TRANSFER',
            'DAF_GRANT', 'EMPLOYER_MATCH', 'DEMO_SIMULATED'
        )
    ),
    external_txn_id TEXT,
    idempotency_key TEXT UNIQUE,
    cash_counted_by_user_1 UUID REFERENCES users(id),
    cash_counted_by_user_2 UUID REFERENCES users(id),
    sankalp_for_name TEXT,
    sankalp_gotra TEXT,
    plaque_display_name VARCHAR(36),
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    payment_status TEXT NOT NULL DEFAULT 'SUCCEEDED'
        CHECK (payment_status IN ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUNDED')),
    donated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (
        payment_method <> 'CASH_HUNDI'
        OR (cash_counted_by_user_1 IS NOT NULL AND cash_counted_by_user_2 IS NOT NULL AND cash_counted_by_user_1 <> cash_counted_by_user_2)
    )
);

CREATE INDEX IF NOT EXISTS idx_donations_family_time ON donations(family_id, donated_at DESC) WHERE payment_status = 'SUCCEEDED';
CREATE INDEX IF NOT EXISTS idx_donations_month ON donations(donated_at DESC) WHERE payment_status = 'SUCCEEDED';

CREATE TABLE IF NOT EXISTS puja_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_ref TEXT NOT NULL UNIQUE,
    puja_service_id UUID NOT NULL REFERENCES puja_services(id),
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    location_mode TEXT NOT NULL CHECK (location_mode IN ('AT_TEMPLE', 'AT_HOME', 'LIVE_VIDEO')),
    requested_start_at TIMESTAMPTZ NOT NULL,
    confirmed_start_at TIMESTAMPTZ,
    assigned_priest_id UUID REFERENCES users(id),
    home_address TEXT,
    sankalp_names TEXT NOT NULL,
    gotra TEXT,
    nakshatra TEXT,
    special_notes TEXT,
    dakshina_donation_id UUID REFERENCES donations(id),
    status TEXT NOT NULL DEFAULT 'REQUESTED'
        CHECK (status IN ('REQUESTED', 'MUHURTAM_PROPOSED', 'CONFIRMED', 'COMPLETED', 'CANCELLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sponsorship_date_bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seva_type TEXT NOT NULL CHECK (
        seva_type IN (
            'DAILY_CHANDI_PATH', 'DAILY_FLOWER_SHRINGAR', 'MONTHLY_AKHANDA_JYOTI',
            'SUNDAY_ANNADANAM_SHARE', 'SUNDAY_ANNADANAM_FULL'
        )
    ),
    service_date DATE NOT NULL,
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    donation_id UUID REFERENCES donations(id) ON DELETE SET NULL,
    sankalp_occasion TEXT,
    is_public_acknowledgment BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sponsorship_date ON sponsorship_date_bookings(seva_type, service_date);

-- Two-Bucket Temple Needs
CREATE TABLE IF NOT EXISTS temple_needs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug TEXT NOT NULL UNIQUE,
    bucket_type TEXT NOT NULL CHECK (bucket_type IN ('BUCKET_1_MONEY', 'BUCKET_2_GOODS')),
    category TEXT NOT NULL CHECK (
        category IN (
            'KITCHEN_ANNADANAM', 'WASHROOM_CLEANING', 'PUJA_SANCTUM',
            'GURUKUL_CLASSROOM', 'SOUND_FACILITY'
        )
    ),
    total_sets_count INTEGER NOT NULL DEFAULT 1 CHECK (total_sets_count > 0),
    unit_name TEXT NOT NULL,
    image_url TEXT,
    is_urgent_homepage BOOLEAN NOT NULL DEFAULT FALSE,
    priority_rank INTEGER NOT NULL DEFAULT 100,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS temple_need_sets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    need_id UUID NOT NULL REFERENCES temple_needs(id) ON DELETE CASCADE,
    set_number INTEGER NOT NULL CHECK (set_number > 0),
    quantity_in_set INTEGER NOT NULL DEFAULT 1 CHECK (quantity_in_set > 0),
    equivalent_amount_cents BIGINT CHECK (equivalent_amount_cents IS NULL OR equivalent_amount_cents > 0),
    due_date DATE,
    status TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'PLEDGED', 'FULFILLED')),
    UNIQUE (need_id, set_number)
);

CREATE INDEX IF NOT EXISTS idx_need_sets_status ON temple_need_sets(status, due_date);

CREATE TABLE IF NOT EXISTS need_pledges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    signup_id TEXT NOT NULL UNIQUE,
    need_set_id UUID NOT NULL REFERENCES temple_need_sets(id) ON DELETE CASCADE,
    family_id UUID REFERENCES families(id) ON DELETE SET NULL,
    donor_name TEXT NOT NULL,
    donor_phone TEXT NOT NULL,
    donor_email TEXT NOT NULL,
    preferred_dropoff_window TEXT,
    agreed_due_date DATE NOT NULL,
    grace_expires_at TIMESTAMPTZ,
    pledge_status TEXT NOT NULL DEFAULT 'PLEDGED'
        CHECK (pledge_status IN ('PLEDGED', 'FULFILLED', 'RELEASED_EXPIRED', 'CANCELLED')),
    donation_id UUID REFERENCES donations(id) ON DELETE SET NULL,
    attributed_patron_profile_id UUID REFERENCES patron_profiles(id) ON DELETE SET NULL,
    reminder_sent_at TIMESTAMPTZ,
    received_at TIMESTAMPTZ,
    verified_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Guarantees no two devotees can claim or fulfill the exact same need set concurrently
CREATE UNIQUE INDEX IF NOT EXISTS idx_one_active_pledge_per_set
    ON need_pledges(need_set_id)
    WHERE pledge_status IN ('PLEDGED', 'FULFILLED');

CREATE INDEX IF NOT EXISTS idx_need_pledges_family ON need_pledges(family_id, pledge_status, received_at DESC);

CREATE TABLE IF NOT EXISTS patron_wishlist_pins (
    patron_profile_id UUID NOT NULL REFERENCES patron_profiles(id) ON DELETE CASCADE,
    need_set_id UUID NOT NULL REFERENCES temple_need_sets(id) ON DELETE CASCADE,
    sort_order INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (patron_profile_id, need_set_id)
);

CREATE TABLE IF NOT EXISTS tax_receipts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    receipt_number TEXT NOT NULL UNIQUE,
    family_id UUID NOT NULL REFERENCES families(id) ON DELETE RESTRICT,
    donation_id UUID REFERENCES donations(id) ON DELETE RESTRICT,
    need_pledge_id UUID REFERENCES need_pledges(id) ON DELETE RESTRICT,
    receipt_kind TEXT NOT NULL CHECK (
        receipt_kind IN ('CASH_SINGLE', 'CASH_ANNUAL_CUMULATIVE', 'IN_KIND_GOODS_ACK')
    ),
    tax_year INTEGER NOT NULL,
    gross_amount_cents BIGINT,
    quid_pro_quo_benefit_cents BIGINT NOT NULL DEFAULT 0,
    in_kind_items_description TEXT,
    pdf_url TEXT,
    issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (
        (receipt_kind = 'IN_KIND_GOODS_ACK' AND gross_amount_cents IS NULL AND in_kind_items_description IS NOT NULL)
        OR (receipt_kind IN ('CASH_SINGLE', 'CASH_ANNUAL_CUMULATIVE') AND gross_amount_cents IS NOT NULL)
    )
);

CREATE TABLE IF NOT EXISTS business_seva_partners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_name TEXT NOT NULL,
    logo_url TEXT,
    website_url TEXT,
    city_state TEXT NOT NULL,
    neutral_service_line VARCHAR(80) NOT NULL,
    seva_category TEXT NOT NULL CHECK (
        seva_category IN ('PUSHPA_SEVA', 'ANNADANAM_SEVA', 'UTSAV_SPONSOR', 'SMARIKA_SPONSOR')
    ),
    tier_level TEXT NOT NULL CHECK (tier_level IN ('GOLD', 'SILVER', 'BRONZE')),
    active_from DATE NOT NULL,
    active_to DATE NOT NULL,
    is_irs_598_verified BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CHECK (active_to >= active_from)
);

CREATE TABLE IF NOT EXISTS seva_spotlights (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spotlight_month DATE NOT NULL,
    spotlight_category TEXT NOT NULL CHECK (
        spotlight_category IN ('PATRON_PILLAR', 'COMMUNITY_SEVA_CHAMPION')
    ),
    family_id UUID NOT NULL REFERENCES families(id) ON DELETE RESTRICT,
    patron_profile_id UUID REFERENCES patron_profiles(id) ON DELETE SET NULL,
    display_name TEXT NOT NULL,
    metrics_snapshot_json JSONB NOT NULL DEFAULT '{}'::jsonb,
    is_auto_selected BOOLEAN NOT NULL DEFAULT TRUE,
    approved_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (spotlight_month, spotlight_category)
);

-- ============================================================================
-- 9. ANALYTICAL VIEWS: FAMILY 360 & DONOR-OF-THE-MONTH DISCOVERY ENGINE
-- ============================================================================

CREATE OR REPLACE VIEW v_family_giving_360 AS
WITH don_agg AS (
    SELECT
        family_id,
        COALESCE(SUM(amount_cents), 0)::BIGINT AS lifetime_donated_cents,
        COALESCE(SUM(amount_cents) FILTER (
            WHERE donated_at >= DATE_TRUNC('month', TIMEZONE('America/Chicago', NOW())) AT TIME ZONE 'America/Chicago'
        ), 0)::BIGINT AS current_month_donated_cents
    FROM donations
    WHERE payment_status = 'SUCCEEDED' AND family_id IS NOT NULL
    GROUP BY family_id
),
pledge_agg AS (
    SELECT
        family_id,
        COALESCE(SUM(total_pledged_cents - paid_to_date_cents), 0)::BIGINT AS open_pledged_cents
    FROM multi_year_pledges
    WHERE status = 'ACTIVE'
    GROUP BY family_id
),
sub_agg AS (
    SELECT
        family_id,
        COALESCE(MAX(consecutive_months_active), 0)::INTEGER AS max_recurring_streak_months
    FROM recurring_subscriptions
    WHERE status = 'ACTIVE'
    GROUP BY family_id
),
needs_agg AS (
    SELECT
        np.family_id,
        COUNT(*) FILTER (WHERE tn.bucket_type = 'BUCKET_1_MONEY' AND np.pledge_status = 'FULFILLED')::INTEGER AS fulfilled_bucket1_count,
        COUNT(*) FILTER (WHERE tn.bucket_type = 'BUCKET_2_GOODS' AND np.pledge_status = 'FULFILLED')::INTEGER AS fulfilled_bucket2_count,
        COUNT(*) FILTER (
            WHERE tn.bucket_type = 'BUCKET_2_GOODS'
              AND np.pledge_status = 'FULFILLED'
              AND np.received_at >= DATE_TRUNC('month', TIMEZONE('America/Chicago', NOW())) AT TIME ZONE 'America/Chicago'
        )::INTEGER AS current_month_goods_count
    FROM need_pledges np
    JOIN temple_need_sets tns ON tns.id = np.need_set_id
    JOIN temple_needs tn ON tn.id = tns.need_id
    WHERE np.family_id IS NOT NULL
    GROUP BY np.family_id
),
p2p_agg AS (
    SELECT
        pp.family_id,
        COALESCE(SUM(d.amount_cents), 0)::BIGINT AS p2p_referred_cents
    FROM patron_profiles pp
    JOIN donations d ON d.attributed_patron_profile_id = pp.id AND d.payment_status = 'SUCCEEDED'
    GROUP BY pp.family_id
),
vol_agg AS (
    SELECT
        family_id,
        COALESCE(SUM(minutes_logged), 0)::NUMERIC / 60.0 AS verified_volunteer_hours,
        COALESCE(SUM(minutes_logged) FILTER (
            WHERE service_date >= DATE_TRUNC('month', TIMEZONE('America/Chicago', NOW()))::DATE
        ), 0)::NUMERIC / 60.0 AS current_month_volunteer_hours
    FROM volunteer_logs
    WHERE family_id IS NOT NULL
    GROUP BY family_id
),
spot_agg AS (
    SELECT
        family_id,
        MAX(spotlight_month) AS last_featured_spotlight_month
    FROM seva_spotlights
    GROUP BY family_id
)
SELECT
    f.id AS family_id,
    f.family_display_name,
    f.default_anonymous,
    COALESCE(d.lifetime_donated_cents, 0)::BIGINT AS lifetime_donated_cents,
    COALESCE(pl.open_pledged_cents, 0)::BIGINT AS open_pledged_cents,
    ((COALESCE(d.lifetime_donated_cents, 0) + COALESCE(pl.open_pledged_cents, 0)) >= 100000) AS is_patron_1000_eligible,
    COALESCE(d.current_month_donated_cents, 0)::BIGINT AS current_month_donated_cents,
    COALESCE(s.max_recurring_streak_months, 0)::INTEGER AS active_recurring_streak_months,
    COALESCE(n.fulfilled_bucket1_count, 0)::INTEGER AS fulfilled_bucket1_count,
    COALESCE(n.fulfilled_bucket2_count, 0)::INTEGER AS fulfilled_bucket2_count,
    COALESCE(n.current_month_goods_count, 0)::INTEGER AS current_month_goods_count,
    COALESCE(p2p.p2p_referred_cents, 0)::BIGINT AS p2p_referred_cents,
    ROUND(COALESCE(v.verified_volunteer_hours, 0), 2) AS verified_volunteer_hours,
    ROUND(COALESCE(v.current_month_volunteer_hours, 0), 2) AS current_month_volunteer_hours,
    sp.last_featured_spotlight_month
FROM families f
LEFT JOIN don_agg d ON d.family_id = f.id
LEFT JOIN pledge_agg pl ON pl.family_id = f.id
LEFT JOIN sub_agg s ON s.family_id = f.id
LEFT JOIN needs_agg n ON n.family_id = f.id
LEFT JOIN p2p_agg p2p ON p2p.family_id = f.id
LEFT JOIN vol_agg v ON v.family_id = f.id
LEFT JOIN spot_agg sp ON sp.family_id = f.id;

CREATE OR REPLACE VIEW v_donor_of_month_candidates AS
SELECT
    g.family_id,
    g.family_display_name,
    pp.id AS patron_profile_id,
    pp.slug AS patron_slug,
    pp.tier_code,
    CASE
        WHEN g.is_patron_1000_eligible THEN 'PATRON_PILLAR'
        ELSE 'COMMUNITY_SEVA_CHAMPION'
    END AS candidate_track,
    g.current_month_donated_cents,
    g.lifetime_donated_cents,
    g.current_month_goods_count,
    g.active_recurring_streak_months,
    g.p2p_referred_cents,
    g.current_month_volunteer_hours,
    -- Composite Impact Score: combines monthly giving + Bucket-2 goods sets + recurring streak + P2P referrals + seva hours
    ROUND((
        (g.current_month_donated_cents / 100.0) * 1.0
        + (g.current_month_goods_count * 75.0)
        + (g.active_recurring_streak_months * 25.0)
        + (g.p2p_referred_cents / 100.0) * 0.5
        + (g.current_month_volunteer_hours * 40.0)
    )::NUMERIC, 2) AS composite_seva_score,
    g.last_featured_spotlight_month
FROM v_family_giving_360 g
LEFT JOIN patron_profiles pp ON pp.family_id = g.family_id AND pp.is_anonymous = FALSE
WHERE g.default_anonymous = FALSE
  AND (
      g.last_featured_spotlight_month IS NULL
      OR g.last_featured_spotlight_month < (DATE_TRUNC('month', TIMEZONE('America/Chicago', NOW()))::DATE - INTERVAL '12 months')::DATE
  )
  AND (
      g.current_month_donated_cents > 0
      OR g.current_month_goods_count > 0
      OR g.active_recurring_streak_months > 0
      OR g.current_month_volunteer_hours > 0
  );
