import PageHeader from "@/app/(components)/PageHeader";
import { loadCharacterData } from "../loader";

type Props = {
  params: Promise<{ uuid: string }>;
};

export default async function SoulsPage({ params }: Props) {
  const { uuid } = await params;
  const { snapshot } = await loadCharacterData(uuid);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Souls"
        title="Collected souls"
        description="Soul progress captured from the latest snapshot."
      />
      {snapshot.collectedSouls.length ? (
        <div className="glass rounded-2xl p-4">
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {snapshot.collectedSouls.map((soul) => (
              <li
                key={soul}
                className="rounded-xl bg-white/5 px-3 py-2 text-sm font-semibold text-white"
              >
                {soul}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="text-sm text-slate-200/80">No souls recorded for this snapshot.</p>
      )}
    </div>
  );
}
