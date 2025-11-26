import Link from "next/link";
import PageHeader from "@/app/(components)/PageHeader";
import StatGrid from "@/app/(components)/StatGrid";
import { listCharacters } from "@/lib/store";
import { formatNumber } from "@/lib/snapshot";

export const metadata = {
  title: "Characters | Bloob Save Viewer",
};

export default async function CharactersPage() {
  const characters = await listCharacters();

  return (
    <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12 sm:px-10">
      <PageHeader
        eyebrow="History"
        title="Uploads & characters"
        description="Browse recently parsed saves, open cached snapshots, or jump into the demo character."
        actions={
          <Link
            href="/upload"
            className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5"
          >
            Upload another save
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2">
        {characters.map((character) => {
          const snapshot = character.snapshot;
          const stats = snapshot
            ? [
                { label: "Level", value: formatNumber(snapshot.level) },
                { label: "Worth", value: `$${formatNumber(snapshot.totalWorth)}` },
              ]
            : [
                { label: "Level", value: "—" },
                { label: "Worth", value: "$—" },
              ];
          return (
            <div key={character.uuid} className="glass rounded-3xl p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-sky-200/80">Character</p>
                  <p className="text-lg font-semibold text-white">{character.uuid}</p>
                  <p className="text-xs text-slate-200/70">
                    Last upload: {new Date(character.updatedAt).toLocaleString()}
                  </p>
                </div>
                <Link
                  href={`/characters/${character.uuid}`}
                  className="rounded-full border border-white/40 px-4 py-2 text-xs font-semibold uppercase tracking-wide text-white/90 transition hover:-translate-y-0.5 hover:border-white hover:text-white"
                >
                  View
                </Link>
              </div>
              <div className="mt-4">
                <StatGrid stats={stats} />
              </div>
              {snapshot ? (
                <p className="mt-3 text-xs text-slate-200/70">
                  Snapshot at {new Date(snapshot.computedAt).toLocaleString()}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
    </main>
  );
}
