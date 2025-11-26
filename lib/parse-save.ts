import { randomUUID } from "node:crypto";
import type { ItemEntry, KillCounts, Snapshot, SkillSnapshot } from "./types";

const SCHEMA_VERSION = 1;

const sanitizeEs3Json = (raw: string) =>
  raw.replace(/"__type"\s*:\s*"string""([^"]+)"/g, '"__type": "string", "value": "$1"');

type RawSave = Record<string, { value?: unknown } | unknown>;

const decodeBase64Json = <T>(encoded?: string | null): T | null => {
  if (!encoded) return null;
  try {
    const decoded = Buffer.from(encoded, "base64").toString("utf8");
    return JSON.parse(decoded) as T;
  } catch (error) {
    console.error("Failed to decode base64 payload", error);
    return null;
  }
};

const toNumber = (value: unknown) =>
  typeof value === "number" ? value : Number.isFinite(Number(value)) ? Number(value) : 0;

const extractSkills = (data: RawSave): SkillSnapshot[] => {
  const skip = new Set(["Total", "Zoom"]);
  const skillMap = new Map<string, SkillSnapshot>();
  const pattern = /^([A-Za-z]+?)(P)?(Level|XP|XPM)$/;

  for (const [key, payload] of Object.entries(data)) {
    const match = key.match(pattern);
    if (!match) continue;
    const [, rawName, prestigeFlag, metric] = match;
    const baseName = rawName.replace(/P$/, "");
    if (skip.has(baseName)) continue;
    const existing = skillMap.get(baseName) ?? { name: baseName, level: 0 };
    const value = (payload as { value?: unknown })?.value;
    if (metric === "Level") {
      if (prestigeFlag === "P") {
        existing.prestige = toNumber(value);
      } else {
        existing.level = toNumber(value);
      }
    }
    if (metric === "XP") {
      existing.exp = toNumber(value);
    }
    if (metric === "XPM") {
      existing.xpPerMinute = toNumber(value);
    }
    skillMap.set(baseName, existing);
  }

  return Array.from(skillMap.values()).sort((a, b) => a.name.localeCompare(b.name));
};

const normalizeItemEntries = (items: unknown[] | null | undefined): ItemEntry[] =>
  Array.isArray(items)
    ? items.map((item) => {
        const entry = item as Record<string, unknown>;
        return {
          name: String(entry.itemName ?? "Unknown item"),
          quantity: toNumber(entry.quantity ?? 0),
          value: toNumber(entry.value ?? 0),
        };
      })
    : [];

const readKillCounts = (value: unknown): KillCounts => {
  if (!value || typeof value !== "object") return {};
  return Object.entries(value as Record<string, unknown>).reduce<KillCounts>((acc, [k, v]) => {
    acc[k] = toNumber(v);
    return acc;
  }, {});
};

const pickMisc = (data: RawSave): Record<string, number | string> => {
  const keys = [
    "totalBloobathons",
    "totalLogsFiremaked",
    "totalPotionsMade",
    "totalItemsCrafted",
    "totalPotsSacrified",
    "totalBonesBuried",
    "totalItemsLootedValue",
    "totalTracked",
    "BankedTime",
    "deathKillCounts",
    "PointsAwarded",
    "PointsPerTask",
    "QuestPoints",
    "BankTeleportUnlocked",
  ];
  const output: Record<string, number | string> = {};
  for (const key of keys) {
    const value = data[key]?.value;
    if (value === undefined) continue;
    output[key] = typeof value === "string" ? value : toNumber(value);
  }
  return output;
};

type ParseOptions = {
  characterUuid: string;
  filename?: string;
};

export const parseSaveText = (raw: string, options: ParseOptions): Snapshot => {
  const sanitized = sanitizeEs3Json(raw);
  let data: RawSave;
  try {
    data = JSON.parse(sanitized) as RawSave;
  } catch {
    throw new Error("Invalid save: could not parse ES3 JSON payload.");
  }

  const bank = normalizeItemEntries(decodeBase64Json(data.SavedBankData?.value));
  const inventory = normalizeItemEntries(decodeBase64Json(data.SavedEquipmentData?.value));
  const collectedItems = Array.isArray(data.CollectedItem?.value) ? data.CollectedItem.value : [];
  const collectedSouls = Array.isArray(data.CollectedSoul?.value) ? data.CollectedSoul.value : [];
  const bossKillCounts = readKillCounts(data.bossKillCounts?.value);
  const npcKillCounts = readKillCounts(data.npcKillCounts?.value);
  const skills = extractSkills(data);
  const totalExp = skills.reduce((sum, skill) => sum + toNumber(skill.exp), 0);

  const gold = toNumber(data.GoldAmount?.value ?? 0);
  const bankWorth = bank.reduce((sum, item) => sum + (item.value ?? 0) * (item.quantity ?? 0), 0);
  const invWorth = inventory.reduce(
    (sum, item) => sum + (item.value ?? 0) * (item.quantity ?? 0),
    0,
  );
  const totalWorth = Math.round(bankWorth + invWorth + gold);

  const miscStats = pickMisc(data);

  const snapshot: Snapshot = {
    id: randomUUID(),
    characterUuid: options.characterUuid,
    schemaVersion: SCHEMA_VERSION,
    computedAt: new Date().toISOString(),
    totalWorth,
    totalExp,
    level: toNumber(data.TotalLevel?.value ?? 0),
    gold,
    skills,
    bank,
    inventory,
    collectedItems,
    collectedSouls,
    bossKillCounts,
    npcKillCounts,
    miscStats,
    beastMastery: {
      enemyName: data.BeastMasteryTaskEnemyName?.value,
      remainingKills: toNumber(data.BeastMasteryTaskRemainingKills?.value ?? 0),
      assignedKills: toNumber(data.BeastMasteryTaskAssignedKills?.value ?? 0),
      tasksCompleted: toNumber(data.BeastMasteryTasksCompleted?.value ?? 0),
      extensions: toNumber(data.BeastMasteryTaskExtensionCount?.value ?? 0),
      pointsAwarded: toNumber(data.PointsAwarded?.value ?? 0),
      pointsPerTask: toNumber(data.PointsPerTask?.value ?? 0),
      questPoints: toNumber(data.QuestPoints?.value ?? 0),
    },
  };

  return snapshot;
};

export const parseSaveFile = async (file: File, characterUuid: string): Promise<Snapshot> => {
  const buffer = Buffer.from(await file.arrayBuffer());
  return parseSaveText(buffer.toString("utf8"), { characterUuid, filename: file.name });
};
