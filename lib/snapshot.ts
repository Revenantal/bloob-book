import type { Snapshot } from "./types";

export const getOwnedItemQuantities = (snapshot: Snapshot) => {
  const map = new Map<string, number>();
  const add = (name: string, quantity: number) => {
    map.set(name, (map.get(name) ?? 0) + quantity);
  };

  for (const item of snapshot.bank) {
    add(item.name, item.quantity);
  }
  for (const item of snapshot.inventory) {
    add(item.name, item.quantity);
  }
  for (const name of snapshot.collectedItems) {
    if (!map.has(name)) map.set(name, 1);
  }

  return map;
};

export const getEncounteredNpcNames = (snapshot: Snapshot) =>
  new Set(Object.keys(snapshot.npcKillCounts ?? {}));

export const getEncounteredBossNames = (snapshot: Snapshot) =>
  new Set(Object.keys(snapshot.bossKillCounts ?? {}));

export const formatNumber = (value: number) => {
  if (value > 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B`;
  if (value > 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value > 10_000) return `${Math.round(value / 1000)}k`;
  return value.toLocaleString();
};
