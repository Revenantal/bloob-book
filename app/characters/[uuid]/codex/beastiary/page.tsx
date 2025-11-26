import NpcCard from "@/app/(components)/NpcCard";
import PageHeader from "@/app/(components)/PageHeader";
import { mapNpcsByName } from "@/lib/reference-data";
import { getEncounteredNpcNames } from "@/lib/snapshot";
import { loadCharacterData } from "../../loader";

type Props = {
  params: Promise<{ uuid: string }>;
};

export default async function BeastiaryPage({ params }: Props) {
  const { uuid } = await params;
  const { snapshot } = await loadCharacterData(uuid);
  const npcsByName = mapNpcsByName();
  const encountered = getEncounteredNpcNames(snapshot);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Codex"
        title="Beastiary"
        description="Encountered NPCs from the latest snapshot."
      />
      {Object.keys(snapshot.npcKillCounts ?? {}).length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from(encountered).map((name) => {
            const ref = npcsByName[name];
            const killCount = snapshot.npcKillCounts?.[name];
            if (!ref) {
              return (
                <div key={name} className="glass rounded-2xl p-4 text-sm text-white/90">
                  <p className="font-semibold">{name}</p>
                  <p className="text-slate-200/80">Kill count: {killCount ?? 0}</p>
                </div>
              );
            }
            return <NpcCard key={ref.slug} npc={ref} encountered killCount={killCount} />;
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-200/80">No NPC encounters recorded for this snapshot.</p>
      )}
    </div>
  );
}
