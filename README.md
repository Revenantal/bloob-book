## Setup

1) Copy `.env.example` to `.env` and fill `DATABASE_URL` (pooled) and `DIRECT_URL` (direct) for Postgres plus any wiki probe overrides. Prisma 7 reads these from `prisma.config.ts`; `DIRECT_URL` is used for migrations/seeding and `DATABASE_URL` for the app (pooled Neon URL recommended).  
   - Add `AWS_REGION`, `S3_BUCKET`, and credentials (or IAM role) so uploads store raw saves privately in S3.
2) Install deps and generate Prisma client (Prisma 7 + adapter):
```bash
npm install
npm run prisma:generate
```
3) Seed reference data (items, souls, bosses, NPCs):
```bash
npm run prisma:seed
```
4) Run the app:
```bash
npm run dev
```

## Features
- Upload `.es3` saves (max size controlled by `MAX_UPLOAD_MB`), parse on the server, and render cached snapshots for deep-linked character pages.
- Demo character seeded from `data/sample-save.es3` to power `/characters/demo` and codex routes without requiring an upload.
- Pages: home, about, upload, characters list, character overview, bank, inventory, skills (with Nivo chart), beast master, souls, misc stats, and codex (items + beastiary).
- Wiki links are resolved via configurable bases with optional HEAD probes and TTL caches.

## Notes
- Reference data lives in `data/reference/*.json` (fields: `id`, `name`, optional `type`, `iconPath`, `wikiOverride`). Seeds normalize names to `snake_case` and populate Prisma.
- Wiki links use `WIKI_BASE_URL` with optional per-entity `wikiOverride`. Probe settings are env-controlled.
- Glassmorphism styling lives in `app/globals.css`; reusable cards/components are under `app/(components)/`.
- Refresh reference data from the sample save with `node scripts/extract-reference.js` (reads `data/sample-save.es3` and rewrites `data/reference/*.json`).
- Upload flow: server action uploads the raw `.es3` to S3 (private), re-reads it from S3, parses into a snapshot, and records the S3 key alongside the snapshot metadata.
