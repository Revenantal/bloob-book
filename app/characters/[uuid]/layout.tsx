import type { ReactNode } from "react";
import CharacterSubnav from "@/app/(components)/CharacterSubnav";

type Props = {
  children: ReactNode;
  params: Promise<{ uuid: string }>;
};

export default async function CharacterLayout({ children, params }: Props) {
  const { uuid } = await params;

  return (
    <main className="mx-auto max-w-6xl px-6 py-10 sm:px-10">
      <div className="mb-8 space-y-3">
        <p className="text-xs uppercase tracking-[0.2em] text-sky-200/80">Character</p>
        <h1 className="text-3xl font-semibold text-white sm:text-4xl">{uuid}</h1>
        <CharacterSubnav uuid={uuid} />
      </div>
      {children}
    </main>
  );
}
