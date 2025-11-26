import PageHeader from "@/app/(components)/PageHeader";
import StatGrid from "@/app/(components)/StatGrid";
import { loadCharacterData } from "../loader";

type Props = {
  params: Promise<{ uuid: string }>;
};

export default async function BeastMasterPage({ params }: Props) {
  const { uuid } = await params;
  const { snapshot } = await loadCharacterData(uuid);
  const beast = snapshot.beastMastery;

  if (!beast) {
    return (
      <div className="space-y-4">
        <PageHeader
          eyebrow="Beast Master"
          title="Tasks"
          description="No beast mastery data captured in this snapshot."
        />
        <p className="text-sm text-slate-200/80">Upload a save to populate beast mastery.</p>
      </div>
    );
  }

  const stats = [
    { label: "Enemy", value: beast.enemyName ?? "Unknown" },
    { label: "Remaining", value: beast.remainingKills?.toString() ?? "–" },
    { label: "Assigned", value: beast.assignedKills?.toString() ?? "–" },
    { label: "Tasks completed", value: beast.tasksCompleted?.toString() ?? "–" },
    { label: "Extensions", value: beast.extensions?.toString() ?? "–" },
    { label: "Points awarded", value: beast.pointsAwarded?.toString() ?? "–" },
    { label: "Points per task", value: beast.pointsPerTask?.toString() ?? "–" },
    { label: "Quest points", value: beast.questPoints?.toString() ?? "–" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Beast Master"
        title="Task progress"
        description="Current assignment and rewards captured from the snapshot."
      />
      <StatGrid stats={stats} />
    </div>
  );
}
