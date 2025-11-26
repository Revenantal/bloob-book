import Image from "next/image";
import { getItemWikiLink } from "@/lib/wiki";
import { ItemRef } from "@/lib/reference-data";

type Props = {
  item: ItemRef;
  owned?: boolean;
  quantity?: number;
};

const fallbackIcon = "/favicon.ico";

export default async function ItemCard({ item, owned = true, quantity }: Props) {
  const href = await getItemWikiLink(item.name, item.wikiOverride);
  const content = (
    <div
      className={`glass relative flex h-full flex-col gap-2 rounded-2xl p-4 transition ${
        owned ? "opacity-100" : "opacity-50"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-white/10">
          <Image
            src={item.iconPath || fallbackIcon}
            alt={item.name}
            fill
            sizes="48px"
            className="object-contain"
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{item.name}</p>
          {item.type ? (
            <p className="text-xs uppercase tracking-wide text-slate-200/70">{item.type}</p>
          ) : null}
        </div>
      </div>
      {quantity !== undefined ? (
        <div className="rounded-xl bg-white/5 px-3 py-2 text-xs text-white/80">
          Quantity: {quantity}
        </div>
      ) : null}
      {!owned ? (
        <span className="absolute inset-0 rounded-2xl border border-white/10 bg-slate-900/20" />
      ) : null}
    </div>
  );

  if (!href) return content;

  return (
    <a href={href} target="_blank" rel="noreferrer">
      {content}
    </a>
  );
}
