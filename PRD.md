# PRD - Bloob Save Viewer

## Goal & Scope
Build a Next.js 16 web app for "Bloobs Adventure Idle" players to upload Unity ES3 (JSON) saves, parse them, and view rich stats (total worth, total XP, skills, inventory, bank). Persist raw saves privately, store derived snapshots, and allow history and deep-linked character pages.

## Users & Use Cases
- Players: upload `.es3`, get immediate stats, revisit `/characters/{uuid}` pages later.
- Explorers: track progress across uploads; export or share screenshots (later).
- Operators (CLI only): run maintenance commands (for example, delete character by UUID with cascade purge of DB records and S3 object); no end-user auth/login in v1.

## Success Criteria
- Median upload to rendered stats under 3 seconds for typical saves; fall back to background parsing if needed while showing a loader.
- Zero public access to raw saves; S3 objects only reachable through time-limited signed URLs from server handlers.
- Clear error and empty states for bad files or missing data; players always understand what to do next.

## Architecture & Modularity
- App Router with server-first components; client components only for interactions (file upload, charts, copy/share).
- Example split: page uses `UploadSection` (client) and `StatsSummary`/`ItemGrid`/`ItemCard` (server or async).
- Separate data loaders from view components; reuse layout primitives (`Card`, `Grid`, `StatRow`).

## Functional Requirements
- Upload: accept a single `.es3` file, enforce size/type, handle malformed saves with actionable errors and reset affordance.
- Parsing: map ES3 to an internal schema; ignore unknown fields gracefully and version the parser output.
- Views: summary totals, per-skill breakdown, inventory and bank, upload timestamp; ready for comparisons later.
- Persistence: raw save to private S3; parsed snapshot to DB; render from snapshot without re-parsing.
- History: list past uploads with timestamps; open entries to re-render from cached snapshot.
- Bootstrap: on init/seeding, ingest the repo-provided `sample-save.es3` as the initial upload to power the demo character pages.

## Routing & Page Requirements (v1)
- `/`: hero with "Upload Your Save" and "View Demo Save" CTA, plus short explanation of privacy and supported content.
- `/about`: tech and approach; mention parser coverage and privacy.
- `/upload`: dedicated upload form with drag-and-drop, validation, progress/error states.
- `/characters`: history/list of uploads with latest snapshot metadata.
- `/characters/{uuid}`: overview (total value/XP/level, recent upload date, quick bank preview).
- `/characters/{uuid}/bank`: full bank grid with hover details and item counts.
- `/characters/{uuid}/inventory`: inventory plus equipped gear; grouped by slot/type.
- `/characters/{uuid}/skills`: skills with XP, levels, prestige, charts (Nivo).
- `/characters/{uuid}/beast-master`: task progression/BeastMastery tasks.
- `/characters/{uuid}/souls`: collected souls list and counts.
- `/characters/{uuid}/misc`: misc stats (deaths, boss kills, thieved counts, NPC kills, bloobathons, logs firemaked, etc.).
- `/characters/{uuid}/codex/items`: codex of all items from the `Item` table; owned items show full `ItemCard`, unowned are greyed placeholders.
- `/characters/{uuid}/codex/beastiary`: codex of monsters/NPCs from the `Npc` table; encountered (kill count > 0 in snapshot) show detail, unencountered greyed out with NPC cards.
- All subpages reuse the same cached snapshot slice; no re-parse per page.
- Componentization example: bank page uses a `Bank` component with a nested `BankStats` summary and a reusable `Item` card for each entry; mirror that pattern for inventory/skills where possible.
- Demo flow: "View Demo Save" opens the demo character page backed by the seeded S3 upload from `sample-save.es3`; it is read-only and does not add a new history entry.

## Upload & Parsing Rules
- Accept files up to a configurable limit (default 10 MB via env); reject others with a friendly message.
- Detect invalid JSON and missing required keys; surface which section failed (skills/inventory/etc.).
- Map item IDs to display names and icons using a maintained lookup table; fallback labels for unknown IDs.
- Track parser schema version; bump when breaking changes to output structure occur.
- Name matching: normalize item names to `snake_case` for lookup against reference data; ensure consistent normalization across seeds and saves.
- Capture kill counts from save fields `bossKillCounts` and `npcKillCounts` to drive beastiary/codex encountered states.

## Wiki Integration
- Item detail links: when rendering items (bank/inventory), link item names to the wiki using `{WIKI_BASE_URL}/wiki/{Item_Name_With_Underscores}` (example: `Blaze Potion` -> `https://bloobsadventureidle.wiki.gg/wiki/Blaze_Potion`).
- Configurable base URL: expose `WIKI_BASE_URL` env with default `https://bloobsadventureidle.wiki.gg/`; link generation should be resilient to missing/invalid env (fallback to no link).
- Existence check: optionally probe the wiki for a page (e.g., HEAD request) before showing the link; cache positive/negative results (in-memory with TTL) to avoid repeated calls and gracefully fall back to plain text if unknown.
- Defaults (env-overridable): 200 ms per probe timeout with concurrency limits; cache positives for 1 week and negatives for 24h; if a probe times out or fails, render without a link.
- NPC wiki: NPC cards link to `{NPC_WIKI_BASE_URL}/wiki/{Npc_Name_With_Underscores}` (example: `Goat` -> `https://bloobs-adventure-idle.fandom.com/wiki/Goat`); default base `https://bloobs-adventure-idle.fandom.com/`.
- Wiki overrides: support per-entity overrides via optional `wikiOverride` fields on items/NPCs to handle disambiguation (for example, `Chicken` -> `https://bloobs-adventure-idle.fandom.com/wiki/Chicken_(Monster)`); use overrides before constructing default URLs.
- Env vars: `WIKI_BASE_URL`, `NPC_WIKI_BASE_URL`, `WIKI_PROBE_TIMEOUT_MS`, `WIKI_CACHE_TTL_POS_MS`, `WIKI_CACHE_TTL_NEG_MS` (document in `.env` with comments).

## Reference Data & Seeding
- Keep a single source of truth in-repo (e.g., `data/reference/{items,souls,bosses,npcs}.json`).
- Validate on load: required fields, unique names/ids; fail seed if invalid to maintain integrity.
- Use the same files to seed Prisma and to derive UI lookup maps to avoid drift.

## Caching & Persistence
- Server snapshot cache: stale-while-revalidate ~30 days; serve from cached snapshot/DB and avoid S3 reads unless cache miss.
- Invalidate immediately on new upload for the same `uuid` or on schema version bump; rebuild snapshot then cache.
- Route handlers use snapshots; subpages never re-parse raw saves.

## Data Model (draft)
- `Character`: uuid (public-facing), lastSnapshotId.
- `Upload`: id, characterUuid (FK), s3Key, originalFilename, createdAt, schemaVersionAtUpload.
- `Snapshot`: id, uploadId (FK), totalWorth, totalExp, level, perSkill[{name, level, exp, prestige}], inventorySummary (incl. bank), computedAt, schemaVersion.
- Reference tables: `Item` (id, name, type, iconPath nullable, wikiOverride nullable), `Soul` (id, name), `Boss` (id, name), `Npc` (id, name, iconPath nullable, wikiOverride nullable) seeded from static lists; used to compute uncollected items/souls/bosses/npcs and to drive rendering of related pages. Icon paths default to null, falling back to generic assets. Reference JSON entries follow `{id, name, type?, iconPath?, wikiOverride?}` and are normalized to `snake_case` during seeding.

## Non-Functional
- Security: S3 bucket private-only (block public ACLs/policies), no public access to S3 objects; use short-lived signed URLs only from server routes/actions. Store AWS creds/region/bucket in env (for example, `.env.local`, host secrets); never expose keys to client bundles. Encrypt at rest (SSE-S3) and avoid logging save contents. App links may be guessable, but S3 must remain unreachable without signed access.
- Performance: target median upload-to-stats under 3 seconds; allow background parsing with optimistic UI as needed.
- Reliability: graceful handling of malformed saves; retries on S3/DB operations. Provide operator-only CLI/maintenance commands (for example, delete character by UUID) to cascade-purge DB records and S3 object; no end-user authentication/login in v1.
- UX: Tailwind CSS 4 for styling; fully responsive layouts (mobile-first) with accessible light and dark modes. Visual direction: glassmorphism with floating/translucent cards and soft blur; take stylistic cues from `https://github.com/Revenantal/bloobs-herbology-calculator` while keeping Next.js patterns.

## Telemetry & Ops
- Log upload events with timestamps, file size, and parser schema version (no raw data).
- Capture parser error counts by category to prioritize fixes.
- Log item/wiki lookup failures (without save contents) to monitor integration health.
- CLI commands: purge character by UUID (delete S3 object and DB rows), backfill snapshots after parser upgrade, recalc cache for a character.

## Component Map (proposed)
- Layout & primitives: `AppLayout` (shell with header/nav/footer, theme toggle), `Card`, `Section`, `Grid`, `StatRow`, `Badge`, `Pill`, `Tabs`, `Accordion`, `Skeleton`, `PageHeader`, `EmptyState`, `ErrorState`, `LoadingState`.
- Upload & entry: `UploadSection`/`UploadForm` (client drag/drop, validation, progress/errors), `DemoSaveCTA` (loads seeded `sample-save.es3` snapshot), `UploadHistoryList`.
- Navigation: `MainNav`, `CharacterSubnav`, `Breadcrumbs` (optional for deep pages).
- Character overview: `CharacterOverview`, `SummaryStats`, `BankPreview`, `RecentActivity`.
- Bank: `Bank` (layout), `BankStats` (aggregates), `BankFilters` (optional client), `BankGrid`, reusable `ItemCard` (uses a generic item image fallback).
- Inventory & gear: `Inventory`, `EquipmentSlots`, `LoadoutSummary`, reuse `ItemCard` (uses a generic item image fallback).
- Skills: `Skills`, `SkillCard`, `SkillChart` (client via Nivo), `SkillFilters` (optional client).
- Beast Master: `BeastMaster`, `TaskRow`.
- Souls: `Souls`, `SoulCard`.
- Misc stats: `MiscStats`, `StatTable` (generic table for grouped metrics).
- History & snapshots: `SnapshotList`, `SnapshotDetail`.
- Data/loaders (non-UI modules): `getSnapshot`, slice helpers (`getBankSlice`, `getInventorySlice`, `getSkillsSlice`), `parseSave` with schema versioning, `seedDemoSave` to ingest `sample-save.es3` on init.

## Tech Stack
- Next.js 16, TypeScript, Tailwind 4, ESLint (core web vitals). Prisma ORM + Postgres; AWS SDK for S3.
- Hosting: target Vercel but stay portable; avoid Vercel-only features. Use standard Next.js App Router APIs, server actions/route handlers, and env vars compatible with other hosts.
- Charts: use existing Nivo dependency for skill/XP visualizations to avoid new charting dependencies.

## Milestones
1) Parser prototype with `sample-save.es3`; document schema and derived fields.
2) UI shell: upload (client), summary/stat components (server), history list.
3) Wire S3 + DB + ORM; persist uploads and snapshots; caching layer.
4) Polish: error/loading/empty states, accessibility, optional comparisons.

## Decisions
- Access model: public links within the app; no auth for viewing character pages, but storage remains private with signed URLs.
- Hosting: target Vercel for deployment speed, but avoid lock-in by sticking to standard Next.js App Router features, env-based config, and portable S3/DB wiring.
- Code format/tooling: ESLint-only (Next Core Web Vitals rules); use standard folder structure consistent with Next.js App Router.
- Data retention: uploads and snapshots retained indefinitely; no user-initiated deletion in v1 (operator CLI purge only).

## Open Questions
1) None currently; revisit if new scope changes arise.
