# Phase 7 — Real event archive and quality assurance

## Data imported into the connected Supabase project
Seven completed activities from the supplied 2026 Vachan club report were added as completed events, separately from the eight scheduled/planned activities. All completed-event registration is closed. Each has its own page and event-linked album.

| Completed event | Date | Photographs | Poster |
|---|---|---:|---:|
| V-MUN | 28 Feb 2026 | 4 | 1 |
| Saanjh canteen activity | 9 Apr 2026 | 0 | 0 |
| Vintage Vendetta | 17 Apr 2026 | 0 | 0 |
| KMIT Evening anchoring | 18 Apr 2026 | 5 | 0 |
| Speakers League | 22 Aug 2026 | 0 | 1 |
| V-Roulette | 6 Nov 2026 | 3 | 1 |
| Cloak & Clues | 28 Nov 2026 | 2 | 1 |

The public summaries are paraphrased, using the final written event record for the timings and venue where a promotional poster differs. Exact times/venues that were not confirmed are not invented. Individual recognition names and anchor rosters remain in the private report. The original posters are retained as historical promotional material. Event material was sourced only from the supplied document: no fabricated photos or stock images.

The 18 event images total 1,396,789 bytes, compressed JPEGs without original image metadata. Event pages show descriptions, highlights, skills, available participation counts, poster and an event-specific gallery. Past activities do not appear in the projected roadmap. The home page features the three latest completed activities; the Events page has All, Projected and Past filters. Archived events and their linked album images are hidden from public readers.

## Private reports
The sixth-phase protected core login also protects the new Private reports tab. Only a valid core session can list or download the report. The uploaded source document was compacted by re-encoding embedded images; document XML and written text were retained, the resulting Word ZIP passed a structural integrity check, and its live database SHA-256 matched the local compacted copy (924,488 bytes). Original full-resolution file remains in the user's Library. This is one combined report, rather than seven separate original files. No report bytes, complete report text or private file URL are committed to GitHub. The report is stored in a separate RLS-enabled table without public SELECT or public RPC grants. Downloads use authenticated POST requests with no-store responses. Adding future report files currently requires an authorized server-side import; a self-service file uploader is not included.

The migration `202612250003_event_archive_private_reports.sql` has been applied; it creates linked albums and private report support. The actual uploaded content is stored in the existing Supabase project, not in the Git history.

## Verification
- TypeScript, production build, database and API tests passed.
- Production HTTP smoke test using isolated PostgreSQL and actual extracted public material: 29 routes, all seven completed events and 18 media assets; private-report session, download and logout checks passed.
- Live Supabase transaction verified 15 total events (7 completed + 8 projected), 7 albums, 14 photographs, 4 posters, 1 ready private report; all 18 public image RPC outputs matched stored bytes. Report download hash matched the compacted file, unauthenticated list/download and logged-out session were denied. Eight private tables have RLS; anon/authenticated database roles lack RPC execution and report SELECT. Synthetic QA session rolled back.
- Playwright dashboard tests cover mobile/tablet/desktop, including the private report tab. Browser execution is blocked here by unavailable Chromium. A full visual, touch and responsive layout check on physical devices is still required. HTTP checks are not visual testing.

Run `npm run test:db`, `npm run test:api`, `npm run typecheck`, `npm run build`, `npm run test:http` (synthetic archive fixture), and `npm run test:e2e` (requires Playwright Chromium). Do not use real credentials for automated tests. To verify the real archive after deployment, visit Home > Recent events, Events > Past events, the 7 individual event detail pages and Gallery. At /core/dashboard, select Private reports and download the report. Sign out and confirm it cannot be accessed from a public session. Check dark/light mode, mobile navigation, text clarity and absence of horizontal overflow at phone, tablet and laptop widths.

## Phase 8 handoff
The database content and code are ready for deployment, but no production website URL exists yet. Connect the existing GitHub repo to the intended free-tier hosting provider and set server environment variables described in Phase 5. Do not share secret keys or shared passwords in chat or commit them. The production app will read real content from Supabase; an unconfigured preview falls back to the original projected schedule without live media. Use the deployed preview for physical-device testing before calling Phase 7 fully complete.
