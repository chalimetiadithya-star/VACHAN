# Vachan — The Speakers’ Club of KMIT

Phase 4 of the Vachan digital club platform. The public frontend is implemented in Next.js and TypeScript with a mobile-first black, white and gold visual identity. It includes both original club logos, dark and light themes, and the supplied Indradhanush projected plan.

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
| Next.js App Router | Page routing, server rendering and future API endpoints |
| React | Reusable components and interactive filters, menu and theme |
| TypeScript | Types and safer code |
| Tailwind CSS v4 + regular CSS | Layout utilities, responsive styles and theme tokens |
| Fontsource | Self-hosted Inter and Playfair Display fonts |
| Lucide | Accessible interface icons |
| Playwright | Cross-viewport and interaction regression tests |
| PostgreSQL and Supabase (planned) | Persistent data, backend and file storage |
| Vercel (planned) | Free-tier deployment |

## Where to look

- `app/` — route-based public pages; each directory contains its own page.
- `components/` — reusable header, footer, theme control, event cards, filters, roadmap and interface primitives.
- `lib/content.ts` — supplied event data, navigation and official Instagram URL. Later replaced by database-backed content.
- `app/globals.css` — color variables, typography, responsive layouts, motion and accessibility.
- `public/logos/` — supplied official logos, unchanged.
- `tests/frontend.spec.ts` — six viewport-width checks plus interactions.

## Verify

```bash
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright checks 20 public routes at 360, 390, 768, 1024, 1440 and 1920 pixels, mobile navigation, theme persistence, event filtering, month view and FAQ disclosures.

## Current scope and known limits

- Public website and navigation, projected event archive, individual event pages, roadmap timeline and month view, about, team, legacy, gallery, first-year corner, Idea Box, contact and announcements are implemented.
- The month view intentionally displays dates as pending because only projected months were supplied.
- No fictional team names, past event dates, participant counts or event photos have been added.
- Registration, idea submission, core authentication, private dashboards, content editing and uploads are intentionally unavailable until secure backend implementation. No real credentials or form data should be entered during this phase.
- No Supabase instance, hosted environment, paid resource or public deployment has been provisioned. Deployment will use the agreed zero-cost approach subject to provider free-tier limits.
- Student/member browsing is public and does not require sign-in. The future core team will use a shared password and an unverified name label, so its access model is a shared administrator group.

## Next phase

Implement the PostgreSQL schema and server-side API layer, core authentication with securely hashed shared secret and server-managed sessions, RLS/authorization, validated registration with capacity enforcement, and private storage. Do not add service secrets to source control.
