# Phase 5 — database and backend

## What is implemented

The public Next.js pages call `POST /api/[action]` with JSON. The route validates input, checks the core session where required and calls the Supabase Data API using a **server-only** secret key. A PostgreSQL function performs transactional operations. The browser does not contact private tables directly.

| Action | Access | Function |
| --- | --- | --- |
| availability | Public | Determine whether the event accepts registrations |
| register | Public | Save name, college, email and phone and return a registration UUID |
| ideas | Public | Submit a named or anonymous idea and return a private tracking code |
| track | Public | Return the idea status using the private code |
| login | Shared core password | Issue an eight-hour HTTP-only session cookie |
| session, logout | Current core session | Check and revoke session |
| participants | Current core session | List up to 100 registration records for an event at a time |
| listIdeas, review | Current core session | List ideas, update status using idea UUID |
| eventSettings | Current core session | Configure capacity, deadline and accepting flag |

The database serializes registration attempts for each event with a row lock. A unique constraint prevents repeat registrations using the same normalized email for that event. Physical identity and contact ownership are not verified. Each event requires a configured capacity and future deadline before registration opens. A student receives an on-screen ID, with no email service or payment service.

All five tables are in the private `vachan` schema, with row-level security enabled and no public policies. The only public-schema function is a security-invoker RPC that grants execution to the server role only. The secret key bypasses RLS and must be kept outside the browser and public repository. The public routes never return another student's private registration details. Shared core access cannot establish individual identity or prevent a member from selecting another member's name.

For ideas, the database stores only a hash of the student's secret tracking code, and the core team uses a separate idea UUID. Anonymous submissions omit the name. Avoid putting identifying information in an idea description. Rate limits use a hashed request bucket rather than storing a raw IP address.

## Database setup

The migration in `supabase/migrations/202612250001_vachan.sql` has been applied to the existing Vachan Supabase project (`seurwdnbrzyzexbygvjr`). Do not reapply it to that same database. On a new database, apply it once through the SQL editor or migration workflow.

All eight events from the supplied plan have been inserted, with accepting disabled and dates/capacities unconfirmed. The event names and descriptions still come from `lib/content.ts`. Phase 6 will expand administrative content management and support custom form fields, private document/media storage and event details. Do not activate registrations until the club confirms participation rules, deadline, capacity and a participant data retention plan.

## Connect the Next.js runtime

Copy `.env.example` to `.env.local` for local development, or set the corresponding server-side environment variables in the deployment platform.

- `SUPABASE_URL` is the project API URL, which is public.
- `SUPABASE_SECRET_KEY` is the secret key from Supabase Settings → API Keys. Store it only in the server environment. Prefer the newer `sb_secret_...` key. Never paste it into chat, commit it, or use a `NEXT_PUBLIC_` prefix.
- `CORE_MEMBERS` is the approved list of six names separated by a pipe character (|). The names populate the dropdown. Use only club-approved public labels.
- Run `npm run core:password` in a trusted local terminal to generate a random shared password and its scrypt hash. Save the password securely and set only the hash in `CORE_PASSWORD_HASH`. Rotation invalidates existing cookies. Do not store the password in the project.
- Optionally set `APP_ORIGIN` to the exact deployed origin for origin validation.

The app fails closed when connection or authentication configuration is missing. The Supabase management connection was used for database migration/testing. It does not supply the running Next.js application with a secret key. No production runtime has been configured or deployed in Phase 5.

## Verification

- Local PostgreSQL migration and role isolation tests: `npm run test:db`.
- Route-handler integration tests using isolated PostgreSQL and an injected RPC adapter: `npm run test:api`.
- TypeScript and optimized production build: passed.
- Live SQL verification on the connected project: registration opening, saving a synthetic registration, case-insensitive duplicate prevention, anonymous idea submission and status review, admin session and logout. All synthetic writes were rolled back. Confirmed eight closed events and zero registration, idea and session rows afterward.
- Supabase security and performance advisors: informational findings for intentionally policy-free RLS tables and unused indexes in the new empty database. No warning/error findings were returned.
- Live website-to-Supabase HTTP requests require server environment setup. The full protected management interface, custom registration fields, media/document uploads and final end-to-end browser testing remain later phases.

No paid services or additional projects were created.
