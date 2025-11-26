import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import pg from "pg";

type ReferenceRecord = {
  id: number;
  name: string;
  type?: string;
  iconPath?: string | null;
  wikiOverride?: string | null;
};

const datasourceUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!datasourceUrl) {
  throw new Error("DATABASE_URL (or DIRECT_URL) must be set before seeding.");
}

// Prefer the direct URL for seeding by normalizing it onto DATABASE_URL.
process.env.DATABASE_URL = datasourceUrl;

const pool = new pg.Pool({ connectionString: datasourceUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

const toSnakeCase = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");

const loadReference = (fileName: string): ReferenceRecord[] => {
  const filePath = path.join(process.cwd(), "data", "reference", fileName);
  const raw = fs.readFileSync(filePath, "utf-8");
  const data = JSON.parse(raw) as ReferenceRecord[];
  const ids = new Set<number>();
  const names = new Set<string>();

  for (const entry of data) {
    if (!entry.id || !entry.name) {
      throw new Error(`Invalid record in ${fileName}: ${JSON.stringify(entry)}`);
    }
    if (ids.has(entry.id)) {
      throw new Error(`Duplicate id in ${fileName}: ${entry.id}`);
    }
    if (names.has(entry.name)) {
      throw new Error(`Duplicate name in ${fileName}: ${entry.name}`);
    }
    ids.add(entry.id);
    names.add(entry.name);
  }

  return data;
};

const upsertItems = async (records: ReferenceRecord[]) => {
  for (const record of records) {
    const slug = toSnakeCase(record.name);
    await prisma.item.upsert({
      where: { slug },
      update: {
        name: record.name,
        type: record.type ?? null,
        iconPath: record.iconPath ?? null,
        wikiOverride: record.wikiOverride ?? null,
      },
      create: {
        id: record.id,
        slug,
        name: record.name,
        type: record.type ?? null,
        iconPath: record.iconPath ?? null,
        wikiOverride: record.wikiOverride ?? null,
      },
    });
  }
};

const upsertSouls = async (records: ReferenceRecord[]) => {
  for (const record of records) {
    const slug = toSnakeCase(record.name);
    await prisma.soul.upsert({
      where: { slug },
      update: { name: record.name },
      create: {
        id: record.id,
        slug,
        name: record.name,
      },
    });
  }
};

const upsertBosses = async (records: ReferenceRecord[]) => {
  for (const record of records) {
    const slug = toSnakeCase(record.name);
    await prisma.boss.upsert({
      where: { slug },
      update: { name: record.name },
      create: {
        id: record.id,
        slug,
        name: record.name,
      },
    });
  }
};

const upsertNpcs = async (records: ReferenceRecord[]) => {
  for (const record of records) {
    const slug = toSnakeCase(record.name);
    await prisma.npc.upsert({
      where: { slug },
      update: {
        name: record.name,
        iconPath: record.iconPath ?? null,
        wikiOverride: record.wikiOverride ?? null,
      },
      create: {
        id: record.id,
        slug,
        name: record.name,
        iconPath: record.iconPath ?? null,
        wikiOverride: record.wikiOverride ?? null,
      },
    });
  }
};

async function main() {
  const [items, souls, bosses, npcs] = [
    loadReference("items.json"),
    loadReference("souls.json"),
    loadReference("bosses.json"),
    loadReference("npcs.json"),
  ];

  await upsertItems(items);
  await upsertSouls(souls);
  await upsertBosses(bosses);
  await upsertNpcs(npcs);

  console.log("Reference data seeded successfully.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
