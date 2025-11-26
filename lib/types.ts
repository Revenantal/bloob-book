export type SkillSnapshot = {
  name: string;
  level: number;
  exp?: number;
  prestige?: number;
  xpPerMinute?: number;
};

export type ItemEntry = {
  name: string;
  quantity: number;
  value?: number;
  type?: string | null;
};

export type KillCounts = Record<string, number>;

export type Snapshot = {
  id: string;
  characterUuid: string;
  schemaVersion: number;
  computedAt: string;
  totalWorth: number;
  totalExp: number;
  level: number;
  gold: number;
  skills: SkillSnapshot[];
  bank: ItemEntry[];
  inventory: ItemEntry[];
  collectedItems: string[];
  collectedSouls: string[];
  bossKillCounts: KillCounts;
  npcKillCounts: KillCounts;
  miscStats: Record<string, number | string>;
  beastMastery?: {
    enemyName?: string;
    remainingKills?: number;
    assignedKills?: number;
    tasksCompleted?: number;
    extensions?: number;
    pointsAwarded?: number;
    pointsPerTask?: number;
    questPoints?: number;
  };
};

export type UploadRecord = {
  id: string;
  characterUuid: string;
  snapshotId: string;
  originalFilename: string;
  s3Key?: string;
  createdAt: string;
  schemaVersionAtUpload: number;
};

export type CharacterRecord = {
  uuid: string;
  lastSnapshotId?: string;
  uploads: UploadRecord[];
  createdAt: string;
  updatedAt: string;
};
