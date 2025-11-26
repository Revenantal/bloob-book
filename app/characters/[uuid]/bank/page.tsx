import ItemCard from "@/app/(components)/ItemCard";
import PageHeader from "@/app/(components)/PageHeader";
import { mapItemsByName } from "@/lib/reference-data";
import { formatNumber } from "@/lib/snapshot";
import { loadCharacterData } from "../loader";

type Props = {
  params: Promise<{ uuid: string }>;
};

export default async function BankPage({ params }: Props) {
  const { uuid } = await params;
  const { snapshot } = await loadCharacterData(uuid);
  const itemsByName = mapItemsByName();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Bank"
        title="Stored items"
        description={`Total worth $${formatNumber(snapshot.totalWorth)} • ${snapshot.bank.length} slots`}
      />
      {snapshot.bank.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {snapshot.bank.map((entry) => {
            const ref = itemsByName[entry.name];
            if (!ref) {
              return (
                <div
                  key={`${entry.name}-${entry.quantity}`}
                  className="glass rounded-2xl p-4 text-sm text-white/90"
                >
                  <p className="font-semibold">{entry.name}</p>
                  <p className="text-slate-200/80">Quantity: {entry.quantity}</p>
                </div>
              );
            }
            return <ItemCard key={ref.slug} item={ref} quantity={entry.quantity} />;
          })}
        </div>
      ) : (
        <p className="text-sm text-slate-200/80">No bank entries recorded for this snapshot.</p>
      )}
    </div>
  );
}
