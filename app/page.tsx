import Link from "next/link";
import PageHeader from "@/app/(components)/PageHeader";
import StatGrid from "@/app/(components)/StatGrid";
import { getSnapshotForCharacter, seedDemoSave } from "@/lib/store";
import { formatNumber } from "@/lib/snapshot";

export default async function Home() {
  await seedDemoSave();
  const demo = await getSnapshotForCharacter("demo");

  const stats = demo
    ? [
        { label: "Total worth", value: `$${formatNumber(demo.totalWorth)}` },
        { label: "Total XP", value: formatNumber(demo.totalExp) },
        { label: "Total level", value: formatNumber(demo.level) },
        { label: "Bank items", value: demo.bank.length.toString() },
      ]
    : [
        { label: "Total worth", value: "$—" },
        { label: "Total XP", value: "—" },
        { label: "Total level", value: "—" },
        { label: "Bank items", value: "—" },
      ];

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-12 px-6 py-12 sm:px-10">
      <section className="glass rounded-3xl p-10">
        <PageHeader
          eyebrow="Bloob Save Viewer"
          title="Upload your Bloobs save, parse instantly, and explore rich codex pages."
          description="Securely parse Unity ES3 saves, view totals, bank and inventory, skills, beast mastery, and codex data. Snapshots are cached for deep links and seeded with a demo save."
          actions={
            <div className="flex flex-wrap gap-3">
              <Link
                className="rounded-full bg-white/90 px-5 py-3 text-sm font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
                href="/upload"
              >
                Upload a Save
              </Link>
              <Link
                className="rounded-full border border-white/40 px-5 py-3 text-sm font-semibold text-white/90 transition hover:-translate-y-0.5 hover:border-white hover:text-white"
                href="/characters/demo"
              >
                View Demo Save
              </Link>
              <Link
                className="rounded-full border border-white/20 px-5 py-3 text-sm font-semibold text-white/80 transition hover:-translate-y-0.5 hover:border-white/50 hover:text-white"
                href="/characters/demo/codex/items"
              >
                Browse Codex
              </Link>
            </div>
          }
        />
        <div className="mt-6">
          <StatGrid stats={stats} />
        </div>
      </section>
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-3xl p-6 lg:col-span-2">
          <p className="text-xs uppercase tracking-[0.2em] text-sky-200/80">Snapshot cache</p>
          <h2 className="mt-2 text-2xl font-semibold text-white">SWR + 30d TTL</h2>
          <p className="mt-2 text-sm text-slate-200/80">
            Server-side snapshots are reused across character routes, invalidated on uploads or
            schema bumps. Raw saves never leave the server—pages render from cached slices
            (inventory, bank, skills, kills, misc).
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-sm font-semibold text-white">Privacy-first</p>
              <p className="text-sm text-slate-200/80">
                Signed URLs only, no public buckets, and zero client exposure of the ES3 payload.
              </p>
            </div>
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-sm font-semibold text-white">Ready for ops</p>
              <p className="text-sm text-slate-200/80">
                CLI hooks for purge/backfill, telemetry on parser errors, and wiki link health
                checks.
              </p>
            </div>
          </div>
        </div>
        <div className="glass rounded-3xl p-6">
          <p className="text-xs uppercase tracking-[0.2em] text-sky-200/80">Quick links</p>
          <ul className="mt-4 space-y-3 text-sm text-white/90">
            <li>
              <Link className="underline underline-offset-4" href="/characters">
                Upload history & characters
              </Link>
            </li>
            <li>
              <Link className="underline underline-offset-4" href="/characters/demo/bank">
                Explore the demo bank
              </Link>
            </li>
            <li>
              <Link className="underline underline-offset-4" href="/about">
                Read about the stack and parser
              </Link>
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
