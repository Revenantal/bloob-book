import PageHeader from "@/app/(components)/PageHeader";
import { loadCharacterData } from "../loader";

type Props = {
  params: Promise<{ uuid: string }>;
};

export default async function MiscPage({ params }: Props) {
  const { uuid } = await params;
  const { snapshot } = await loadCharacterData(uuid);
  const entries = Object.entries(snapshot.miscStats ?? {});

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Misc"
        title="Miscellaneous stats"
        description="Raw stats pulled from the snapshot."
      />
      {entries.length ? (
        <div className="glass divide-y divide-white/5 overflow-hidden rounded-2xl">
          {entries.map(([key, value]) => (
            <div key={key} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="font-semibold text-white">{key}</span>
              <span className="text-slate-200/80">{String(value)}</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-200/80">No misc stats recorded for this snapshot.</p>
      )}
    </div>
  );
}
