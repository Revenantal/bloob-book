import Link from "next/link";
import PageHeader from "@/app/(components)/PageHeader";
import StatGrid from "@/app/(components)/StatGrid";
import { loadCharacterData } from "./loader";
import { formatNumber } from "@/lib/snapshot";

type Props = {
  params: Promise<{ uuid: string }>;
};

export default async function CharacterOverviewPage({ params }: Props) {
  const { uuid } = await params;
  const { snapshot, uploads } = await loadCharacterData(uuid);
  const stats = [
    { label: "Level", value: formatNumber(snapshot.level) },
    { label: "Total XP", value: formatNumber(snapshot.totalExp) },
    { label: "Total worth", value: `$${formatNumber(snapshot.totalWorth)}` },
    { label: "Gold", value: `$${formatNumber(snapshot.gold)}` },
    { label: "Bank slots", value: snapshot.bank.length.toString() },
    { label: "Inventory slots", value: snapshot.inventory.length.toString() },
    { label: "Skills tracked", value: snapshot.skills.length.toString() },
    { label: "Uploads", value: uploads.length.toString() },
  ];

  const topSkills = [...snapshot.skills]
    .sort((a, b) => (b.level ?? 0) - (a.level ?? 0))
    .slice(0, 4);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Snapshot"
        title="Overview"
        description={`Most recent snapshot computed at ${new Date(
          snapshot.computedAt,
        ).toLocaleString()}`}
        actions={
          <Link
            href="/upload"
            className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5"
          >
            Upload new save
          </Link>
        }
      />

      <StatGrid stats={stats} />

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold text-white">Top skills</h2>
          <p className="mt-1 text-sm text-slate-200/80">Highest levels from this snapshot.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {topSkills.map((skill) => (
              <div key={skill.name} className="rounded-2xl bg-white/5 p-4">
                <p className="text-sm font-semibold text-white">{skill.name}</p>
                <p className="text-2xl font-semibold text-sky-100">{skill.level}</p>
                {skill.exp !== undefined ? (
                  <p className="text-xs text-slate-300/70">XP: {formatNumber(skill.exp)}</p>
                ) : null}
              </div>
            ))}
            {!topSkills.length ? (
              <p className="text-sm text-slate-200/80">No skills recorded yet.</p>
            ) : null}
          </div>
        </div>

        <div className="glass rounded-3xl p-6">
          <h2 className="text-xl font-semibold text-white">Uploads</h2>
          <p className="mt-1 text-sm text-slate-200/80">Most recent uploads for this character.</p>
          <ul className="mt-4 space-y-3">
            {uploads.map((upload) => (
              <li
                key={upload.id}
                className="rounded-2xl bg-white/5 px-4 py-3 text-sm text-white/90"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{upload.originalFilename}</span>
                  <span className="text-xs text-slate-300/80">
                    {new Date(upload.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-slate-300/80">
                  Schema v{upload.schemaVersionAtUpload} • Upload ID {upload.id.slice(0, 8)}
                </p>
              </li>
            ))}
            {!uploads.length ? (
              <li className="text-sm text-slate-200/80">No uploads yet for this character.</li>
            ) : null}
          </ul>
        </div>
      </section>
    </div>
  );
}
