import fs from "node:fs";
import path from "node:path";
import { toSnakeCase } from "./normalize";

export type ItemRef = {
  id: number;
  slug: string;
  name: string;
  type?: string | null;
  iconPath?: string | null;
  wikiOverride?: string | null;
};

export type NpcRef = {
  id: number;
  slug: string;
  name: string;
  iconPath?: string | null;
  wikiOverride?: string | null;
};

const readJson = <T>(fileName: string) => {
  const filePath = path.join(process.cwd(), "data", "reference", fileName);
  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as T[];
};

export const getReferenceItems = (): ItemRef[] =>
  readJson<Omit<ItemRef, "slug">>("items.json").map((item) => ({
    ...item,
    slug: toSnakeCase(item.name),
    iconPath: item.iconPath ?? null,
    wikiOverride: item.wikiOverride ?? null,
    type: item.type ?? null,
  }));

export const getReferenceNpcs = (): NpcRef[] =>
  readJson<Omit<NpcRef, "slug">>("npcs.json").map((npc) => ({
    ...npc,
    slug: toSnakeCase(npc.name),
    iconPath: npc.iconPath ?? null,
    wikiOverride: npc.wikiOverride ?? null,
  }));

export const mapItemsByName = () =>
  getReferenceItems().reduce<Record<string, ItemRef>>((acc, item) => {
    acc[item.name] = item;
    return acc;
  }, {});

export const mapNpcsByName = () =>
  getReferenceNpcs().reduce<Record<string, NpcRef>>((acc, npc) => {
    acc[npc.name] = npc;
    return acc;
  }, {});
