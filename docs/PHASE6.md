# Phase 6 — Core administration
## Start here
Once the server-only environment variables from Phase 5 are configured, sign in at `/core` using the approved core names and shared password, then open `/core/dashboard`. All core members have equal administrative privileges; selected names are unverified labels. The website remains public without a student login.

- Overview: active registrations, events with registration open, ideas, distinct normalized college names, attendance, monthly counts. Refreshed every minute and after changes; not a realtime websocket subscription.
- Events: create, edit, schedule in IST, publish posters, complete events and open/close registration. Required custom short-text questions use stable IDs; submitted answers retain question labels. Archive/delete removes the event from public view while preserving registration history; restore starts with registration closed.
- Participants: search by name, college, email or phone, filter and paginate, mark/undo attendance, cancel and release the capacity slot. A new registration using the same email is allowed after cancellation. Export matching records as Excel-compatible CSV (not XLSX); CSV cells that could be formulas are escaped.
- Ideas: Pending / Under Review / Accepted / Rejected / In Progress / Implemented. The database preserves the Phase 5 Submitted and Approved values, displayed as Pending and Accepted. Tracking tokens remain private.
- Gallery: create albums, upload approved photographs and delete photographs/albums. The browser resizes images; the server decodes and re-encodes JPEG, removes original file metadata, checks bounded dimensions and limits each image to 250,000 bytes. For the initial free-tier MVP, the private PostgreSQL media table stores compressed public image bytes (not a separate Storage bucket). Hard application limits: 30 MB total and 300 images. Public image route serves only gallery images or posters of non-archived events. Remove unused media when approaching limits. The cap is not a guarantee about total Supabase usage, bandwidth, or provider terms.
- Website content: publish, edit, delete announcements, approved public team bios and club milestones. Public pages read from Supabase on request; preview without credentials uses original planned events and empty content lists. No sample content was added to the live database.
- No email service, paid plans, extra Supabase project, or new credentials were created.

## Migration & security
`supabase/migrations/202612250002_core_dashboard.sql` expands the existing schema, preserving Phase 5 data. It has been applied to the connected project. For a fresh project, apply both numbered migrations once in order. Seven private tables have RLS enabled; public and authenticated Supabase roles cannot execute the server RPC. The Next.js API validates the core session for every operation returning personal data or performing changes. Never place the secret key in browser code, GitHub or chat. Use approved photos, avoid requesting sensitive details in custom form questions, and establish club-approved participant data retention and export handling before opening registration.

## Tests
- `npm run test:db`: isolated PostgreSQL, migrations and role checks.
- `npm run test:api`: isolated PostgreSQL and route-handler checks including event create/archive, custom question validation, attendance/cancellation, re-registration, search/filter, content, image compression and delete, unauthenticated rejection.
- `npm run typecheck` and `npm run build`: compile and production build.
- Live Supabase transaction: dashboard session authorization, event creation/archival, required answers, attendance filter, capacity release and media record removal, rolled back; 8 original events, 0 registrations/content/photos, 7 RLS tables, anonymous/authenticated RPC denied.
- `npm run test:e2e`: includes new dashboard tests at 360px, 768px and 1440px with synthetic responses; browser execution pending because Chromium binary is absent in this environment. Complete actual desktop/tablet/mobile workflow and runtime-to-Supabase verification in Phase 7/8.

## Remaining work
Phase 7 is full UI, accessibility, security and responsive integration testing. Phase 8 is deployment and environment setup. Live HTTP operations including uploading photos have not been exercised against the production runtime (secret key still needs runtime configuration). Dedicated file storage for private reports/documents is not implemented by this public media feature.
