import PageHeader from "@/app/(components)/PageHeader";
import StatGrid from "@/app/(components)/StatGrid";
import { formatNumber } from "@/lib/snapshot";
import { loadCharacterData } from "../loader";

type Props = {
  params: Promise<{ uuid: string }>;
};

export default async function SkillsPage({ params }: Props) {
  const { uuid } = await params;
  const { snapshot } = await loadCharacterData(uuid);
  const stats = [
    { label: "Total level", value: formatNumber(snapshot.level) },
    { label: "Tracked skills", value: snapshot.skills.length.toString() },
    { label: "Total XP", value: formatNumber(snapshot.totalExp) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Skills"
        title="Progress & XP"
        description="Skill levels captured from the latest snapshot."
      />
      <StatGrid stats={stats} />
      <div className="glass overflow-hidden rounded-2xl">
        <div className="grid grid-cols-4 bg-white/5 px-4 py-3 text-xs uppercase tracking-wide text-slate-200/70">
          <span>Name</span>
          <span>Level</span>
          <span>XP</span>
          <span>Prestige</span>
        </div>
        <div className="divide-y divide-white/5">
          {snapshot.skills.map((skill) => (
            <div
              key={skill.name}
              className="grid grid-cols-4 items-center px-4 py-3 text-sm text-white/90"
            >
              <span className="font-semibold">{skill.name}</span>
              <span>{skill.level}</span>
              <span>{skill.exp !== undefined ? formatNumber(skill.exp) : "–"}</span>
              <span>{skill.prestige ?? "–"}</span>
            </div>
          ))}
          {!snapshot.skills.length ? (
            <div className="px-4 py-3 text-sm text-slate-200/80">
              No skills recorded for this snapshot.
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
