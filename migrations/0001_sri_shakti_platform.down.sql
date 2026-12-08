-- 0001_sri_shakti_platform.down.sql
-- Clean reverse-dependency rollback for local/CI migration verification.

DROP VIEW IF EXISTS v_donor_of_month_candidates;
DROP VIEW IF EXISTS v_family_giving_360;

DROP TABLE IF EXISTS seva_spotlights;
DROP TABLE IF EXISTS business_seva_partners;
DROP TABLE IF EXISTS tax_receipts;
DROP TABLE IF EXISTS patron_wishlist_pins;
DROP TABLE IF EXISTS need_pledges;
DROP TABLE IF EXISTS temple_need_sets;
DROP TABLE IF EXISTS temple_needs;
DROP TABLE IF EXISTS sponsorship_date_bookings;
DROP TABLE IF EXISTS puja_bookings;
DROP TABLE IF EXISTS donations;
DROP TABLE IF EXISTS multi_year_pledges;
DROP TABLE IF EXISTS recurring_subscriptions;
DROP TABLE IF EXISTS patron_profiles;
DROP TABLE IF EXISTS capital_sponsorship_items;
DROP TABLE IF EXISTS donation_tiers;
DROP TABLE IF EXISTS funds;

DROP TABLE IF EXISTS facility_bookings;
DROP TABLE IF EXISTS facility_spaces;
DROP TABLE IF EXISTS program_enrollments;
DROP TABLE IF EXISTS programs;
DROP TABLE IF EXISTS puja_samagri_items;
DROP TABLE IF EXISTS puja_services;

DROP TABLE IF EXISTS volunteer_logs;
DROP TABLE IF EXISTS volunteer_opportunities;
DROP TABLE IF EXISTS media_gallery_items;
DROP TABLE IF EXISTS daily_darshan_posts;
DROP TABLE IF EXISTS virtual_offerings;
DROP TABLE IF EXISTS live_streams;

DROP TABLE IF EXISTS event_rsvps;
DROP TABLE IF EXISTS event_sponsorship_packages;
DROP TABLE IF EXISTS event_schedule_items;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS panchang_days;

DROP TABLE IF EXISTS darshan_exceptions;
DROP TABLE IF EXISTS darshan_schedules;
DROP TABLE IF EXISTS aarti_stotras;
DROP TABLE IF EXISTS deities;

DROP TABLE IF EXISTS family_tithis;
DROP TABLE IF EXISTS family_members;
DROP TABLE IF EXISTS families;

DROP TABLE IF EXISTS ticker_announcements;
DROP TABLE IF EXISTS entity_translations;
DROP TABLE IF EXISTS ui_translations;
DROP TABLE IF EXISTS cms_blocks;
DROP TABLE IF EXISTS cms_pages;
DROP TABLE IF EXISTS navigation_items;
DROP TABLE IF EXISTS site_settings;

DROP TABLE IF EXISTS otp_challenges;
DROP TABLE IF EXISTS auth_sessions;
DROP TABLE IF EXISTS user_roles;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS locales;
