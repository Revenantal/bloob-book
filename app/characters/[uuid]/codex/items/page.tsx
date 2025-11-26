import ItemCard from "@/app/(components)/ItemCard";
import PageHeader from "@/app/(components)/PageHeader";
import { getReferenceItems } from "@/lib/reference-data";
import { getOwnedItemQuantities } from "@/lib/snapshot";
import { loadCharacterData } from "../../loader";

type Props = {
  params: Promise<{ uuid: string }>;
};

export default async function CodexItemsPage({ params }: Props) {
  const { uuid } = await params;
  const { snapshot } = await loadCharacterData(uuid);
  const ownedQuantities = getOwnedItemQuantities(snapshot);
  const items = getReferenceItems();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Codex"
        title="Items"
        description="Reference items with ownership based on the snapshot."
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => {
          const quantity = ownedQuantities.get(item.name);
          return (
            <ItemCard
              key={item.slug}
              item={item}
              owned={quantity !== undefined}
              quantity={quantity}
            />
          );
        })}
      </div>
    </div>
  );
}
