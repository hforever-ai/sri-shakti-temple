# Sri Shakti Temple (`श्री शक्ति मंदिर`) — Carrollton, TX

Operational Next.js 15 PWA + PostgreSQL 16 web platform and Google AI Studio (Neon) frontend handoff for **Sri Shakti Temple** (`1507 W Hebron Pkwy, Carrollton, TX 75010` · 501(c)(3) EIN `93-4027594` · Grand Opening & Prana Pratishtha: **December 19, 2026**).

## Key Handoff & Architecture Files

- **Google AI Studio Master Prompt:** [`GEMINI_AI_STUDIO_CREATE_APP_PROMPT.md`](./GEMINI_AI_STUDIO_CREATE_APP_PROMPT.md)
- **Live Site HTML Reference:** [`reference/srishaktitemple_original_live.html`](./reference/srishaktitemple_original_live.html)
- **Architecture, Schema & Page Specs:** [`docs/specs/`](./docs/specs/)
  - `sri_shakti_web_platform_blueprint.md`
  - `sri_shakti_postgres_schema_spec.md`
  - `sri_shakti_page_by_page_and_pwa_plan.md`
- **Database Migrations & Config:** [`migrations/`](./migrations/) and [`config/`](./config/)
- **Temple & Sacred Media Assets:** [`public/assets/`](./public/assets/) (`public/assets/temple/` & `public/assets/sacred/`)
- **Backend API Routes (19 Live PostgreSQL Endpoints):** [`src/app/api/`](./src/app/api/)
  - Devotee/Public: `/api/needs/fund`, `/api/needs/pledge`, `/api/donate`, `/api/events/rsvp`, `/api/pujas/book`, `/api/facilities/book`, `/api/programs/enroll`, `/api/live/offering`, `/api/portal/tithis`, `/api/locale`, `/api/calendar/ics`
  - Sevak/Admin: `/api/admin/login`, `/api/admin/logout`, `/api/admin/needs-checkin`, `/api/admin/spotlight`, `/api/admin/ticker`
  - Ops/SEO: `/api/health/live`, `/api/health/ready`, `/api/metrics`, `/llms.txt`

## Local Setup

```bash
cp .env.example .env.local
# Configure DATABASE_URL, SESSION_SECRET, NEXT_PUBLIC_SITE_URL, TEMPLE_TIMEZONE
npm install
npm run dev
```
