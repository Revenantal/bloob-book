import Image from "next/image";
import { getNpcWikiLink } from "@/lib/wiki";
import { NpcRef } from "@/lib/reference-data";

type Props = {
  npc: NpcRef;
  encountered?: boolean;
  killCount?: number;
};

const fallbackIcon = "/favicon.ico";

export default async function NpcCard({ npc, encountered = false, killCount }: Props) {
  const href = await getNpcWikiLink(npc.name, npc.wikiOverride);
  const content = (
    <div
      className={`glass relative flex h-full flex-col gap-2 rounded-2xl p-4 transition ${
        encountered ? "opacity-100" : "opacity-50"
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-white/10">
          <Image
            src={npc.iconPath || fallbackIcon}
            alt={npc.name}
            fill
            sizes="48px"
            className="object-contain"
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">{npc.name}</p>
          <p className="text-xs uppercase tracking-wide text-slate-200/70">Beastiary</p>
        </div>
      </div>
      {killCount !== undefined ? (
        <div className="rounded-xl bg-white/5 px-3 py-2 text-xs text-white/80">
          Kill count: {killCount}
        </div>
      ) : null}
      {!encountered ? (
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
