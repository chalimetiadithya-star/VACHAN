# Vachan — The Speakers’ Club of KMIT

Phase 5 of the Vachan digital club platform. The public frontend is implemented in Next.js and TypeScript with a mobile-first black, white and gold visual identity. It includes both original club logos, dark and light themes, and the supplied Indradhanush projected plan.

## Run locally

Prerequisites: Node.js 20.9 or later and npm. From the repository root:

```bash
npm ci
npm run dev
```

Visit http://localhost:3000. The development wrapper supports both standard Next.js flags and preview environments that pass a host flag.

## Technology stack

| Technology | Role |
| --- | --- |
| Next.js App Router | Page routing, server rendering and API endpoints |
| React | Reusable components and interactive filters, menu and theme |
| TypeScript | Types and safer code |
| Tailwind CSS v4 + regular CSS | Layout utilities, responsive styles and theme tokens |
| Fontsource | Self-hosted Inter and Playfair Display fonts |
| Lucide | Accessible interface icons |
| Playwright | Cross-viewport and interaction regression tests |
| PostgreSQL and Supabase | Persistent data, compressed public media and backend |
| Vercel (planned) | Free-tier deployment |

## Where to look

- `app/` — route-based public pages; each directory contains its own page.
- `components/` — reusable header, footer, theme control, event cards, filters, roadmap and interface primitives.
- `lib/content.ts` — supplied event data, navigation and official Instagram URL. Fallback content; dynamic pages use database-backed public content.
- `app/globals.css` — color variables, typography, responsive layouts, motion and accessibility.
- `public/logos/` — supplied official logos, unchanged.
- `tests/frontend.spec.ts` — six viewport-width checks plus interactions.

## Verify

```bash
npm run test:db
npm run test:api
npm run typecheck
npm run build
npm run test:http
npx playwright install chromium
npm run test:e2e
```

Playwright checks 20 public routes at 360, 390, 768, 1024, 1440 and 1920 pixels, mobile navigation, theme persistence, event filtering, month view and FAQ disclosures.

## Current scope and known limits

- Public website and navigation, projected event archive, individual event pages, roadmap timeline and month view, about, team, legacy, gallery, first-year corner, Idea Box, contact and announcements are implemented.
- The month view intentionally displays dates as pending because only projected months were supplied.
- No fictional team names, past event dates, participant counts or event photos have been added.
- Registration, Idea Box tracking, core session authentication and administrative API operations are implemented. The connected Supabase project has the migration applied; the running website still needs server-only environment variables before it can use it. Events remain closed until approved dates and capacities are configured.
- Student/member browsing remains public without login. Core members share an administrator password and select an unverified name label.
- The core dashboard now supports event editing, custom questions, participant operations, CSV export, idea review, editable public content, and compressed public media. Private core-only report downloads and genuine event archive are implemented; production deployment remains upcoming.
- No paid resources or public website deployments were created.

Read [Phase 5 setup and verification](docs/PHASE5.md) for the database structure, security model and environment configuration.

## Next phase

Phase 7: event archive and security/HTTP testing complete; browser visual testing remains pending until a browser or deployed preview is available. Phase 8: runtime setup and deployment. Read [Phase 7 archive and QA](docs/PHASE7.md). See [Phase 6 dashboard and setup](docs/PHASE6.md). Never add service secrets to source control.
