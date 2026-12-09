# Pixel Arena — source recovery and verification

## Current stage: integrated source candidate, production NOT approved
The recovery archive now includes the original public design, reservation operations, and the restored owner-only content and feedback features. It uses the existing Supabase project and versioned RPCs; no production database writes, schema changes, or deployment changes were made during this recovery.

### Restored source features
- `/admin/content`: structured Azerbaijani forms for blog, article create/edit/archive, About and repeatable facility cards, contact details, games create/edit/archive/restore, tournaments and leader records.
- Public pages read existing live catalog and site copy via server-side no-store queries. New article slugs are accepted; archived article URLs return 404 when the live database is reachable. The old demo player profile button is hidden in public mode.
- `/api/contact`: validated contact form handoff to the existing contact-delivery v2 Edge Function, kind `message`. Messages are stored in the admin inbox, not emailed.
- Public homepage: review submission with name, message and 1–5 rating; published reviews only. `/admin/reviews`: owner-only publish and confirmed remove. `/admin/messages`: owner-only inbox.
- All-date booking list, cancelled booking removal and existing admin auth kept from the recovery archive.

### Verification performed
- 34 TypeScript/TSX source files transpiled with zero syntax errors.
- Strict type checking for the standalone content/form modules.
- Local isolated unit tests passed for content serialization, article addition/archival exclusion, form validation, review/contact handler request validation and mocked gateway handoff/rate limiting, owner denial, moderation, removal confirmation, and save RPC dispatch.
- Existing live Supabase RPC definitions, catalog/site-copy data shapes, tournament constraints, contact-delivery Edge Function v2 request contract, and anonymous versus authenticated RPC privileges were inspected via read-only connector calls. The public review RPC selects published records only. Existing privileged functions check the owner role; direct anonymous admin/moderation RPC calls are not granted.

### Release blockers
- `npm ci --offline` fails ENOTCACHED; online registry DNS resolution fails EAI_AGAIN. Full Next.js build, full TypeScript check, browser/responsive verification, and real authenticated login/CRUD and submission tests were not completed.
- The target host must be securely configured with the existing `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and server-only `ARENA_CONTACT_GATEWAY_TOKEN`. The original gateway secret was not recovered or changed. Do not use its digest as a token or commit any credentials. Both message/review submit APIs deliberately fail closed if it is absent.
- Existing backend migrations beyond the original schema are already present in the user's selected live Supabase project; this archive is not a standalone new database bootstrap. Do not apply the historical initial migration blindly to that project.
- No new Vercel deployment, domain, GitHub commit or verified live URL was created in this recovery. Do not replace the hosted production site with this unverified build.

Run `npm ci`, `npm run test:content`, `npm run typecheck`, and `npm run build` in a network-enabled environment with appropriate package access. After setting authorized host secrets, verify a protected preview, public navigation, mobile video, admin login/logout, anonymous denial, catalog edits, feedback persistence and moderation before production promotion.
