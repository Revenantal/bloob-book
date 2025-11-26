'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";

type Props = {
  uuid: string;
};

const links = [
  { href: (uuid: string) => `/characters/${uuid}`, label: "Overview" },
  { href: (uuid: string) => `/characters/${uuid}/bank`, label: "Bank" },
  { href: (uuid: string) => `/characters/${uuid}/inventory`, label: "Inventory" },
  { href: (uuid: string) => `/characters/${uuid}/skills`, label: "Skills" },
  { href: (uuid: string) => `/characters/${uuid}/beast-master`, label: "Beast Master" },
  { href: (uuid: string) => `/characters/${uuid}/souls`, label: "Souls" },
  { href: (uuid: string) => `/characters/${uuid}/misc`, label: "Misc" },
  { href: (uuid: string) => `/characters/${uuid}/codex/items`, label: "Codex Items" },
  { href: (uuid: string) => `/characters/${uuid}/codex/beastiary`, label: "Beastiary" },
];

export default function CharacterSubnav({ uuid }: Props) {
  const pathname = usePathname();
  return (
    <div className="flex flex-wrap gap-2">
      {links.map((link) => {
        const href = link.href(uuid);
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            className={`rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-wide transition ${
              active
                ? "border-white/70 bg-white/10 text-white"
                : "border-white/20 text-white/70 hover:border-white/50 hover:text-white"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
