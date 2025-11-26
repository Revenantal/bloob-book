import PageHeader from "@/app/(components)/PageHeader";

export const metadata = {
  title: "About | Bloob Save Viewer",
};

const rows = [
  {
    title: "Architecture",
    body:
      "Next.js 16 App Router with server-first components, glassmorphism UI, and client slices only for uploads and charts. Snapshots are cached for 30 days and re-used across deep links.",
  },
  {
    title: "Parsing & schema",
    body:
      "Unity ES3 payloads are sanitized, decoded, and mapped into a versioned snapshot (skills, bank, inventory, kill counts, misc totals). Unknown fields are ignored gracefully.",
  },
  {
    title: "Privacy",
    body:
      "Raw saves stay private. Future S3 wiring uses signed URLs only; UI pulls from derived snapshots instead of the source file.",
  },
  {
    title: "Reference data",
    body:
      "Items, NPCs, bosses, and souls seed a single source of truth in `data/reference`, shared between UI codex pages and Prisma seeds.",
  },
];

export default function AboutPage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-12 sm:px-10">
      <PageHeader
        eyebrow="About"
        title="Built for fast, private Bloobs save introspection"
        description="This viewer bootstraps with a demo save, then turns uploads into cached snapshots for rich overviews, bank and inventory grids, skills, codex entries, and beast mastery progress."
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.title} className="glass rounded-3xl p-6 text-white/90">
            <p className="text-sm uppercase tracking-[0.2em] text-sky-200/80">{row.title}</p>
            <p className="mt-3 text-sm leading-relaxed text-slate-100/80">{row.body}</p>
          </div>
        ))}
      </div>
      <div className="glass rounded-3xl p-6 text-sm text-slate-100/80">
        <p className="font-semibold text-white">Operations & maintenance</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>CLI-friendly: purge a character by UUID or backfill snapshots after parser bumps.</li>
          <li>Telemetry hooks for upload events, parser errors, and wiki link resolution health.</li>
          <li>Configurable wiki bases and probe TTLs via `.env` without changing the bundle.</li>
        </ul>
      </div>
    </main>
  );
}
