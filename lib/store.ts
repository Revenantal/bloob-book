import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { parseSaveText } from "./parse-save";
import type { CharacterRecord, Snapshot, UploadRecord } from "./types";

type CharacterWithSnapshot = CharacterRecord & { snapshot?: Snapshot };

const characters = new Map<string, CharacterRecord>();
const snapshots = new Map<string, Snapshot>();
const uploads = new Map<string, UploadRecord>();

const recordSnapshot = (
  snapshot: Snapshot,
  originalFilename: string,
  s3Key?: string,
): { character: CharacterRecord; upload: UploadRecord; snapshot: Snapshot } => {
  const now = new Date().toISOString();
  const existing = characters.get(snapshot.characterUuid);
  const character: CharacterRecord = existing ?? {
    uuid: snapshot.characterUuid,
    uploads: [],
    createdAt: now,
    updatedAt: now,
  };

  const upload: UploadRecord = {
    id: randomUUID(),
    characterUuid: snapshot.characterUuid,
    snapshotId: snapshot.id,
    originalFilename,
    createdAt: now,
    s3Key,
    schemaVersionAtUpload: snapshot.schemaVersion,
  };

  uploads.set(upload.id, upload);
  character.uploads = [upload, ...character.uploads];
  character.lastSnapshotId = snapshot.id;
  character.updatedAt = now;
  characters.set(character.uuid, character);
  snapshots.set(snapshot.id, snapshot);

  return { character, upload, snapshot };
};

const loadDemoFromDisk = (): Snapshot | null => {
  try {
    const filePath = path.join(process.cwd(), "data", "sample-save.es3");
    const raw = fs.readFileSync(filePath, "utf8");
    return parseSaveText(raw, { characterUuid: "demo", filename: "sample-save.es3" });
  } catch (error) {
    console.error("Failed to seed demo save", error);
    return null;
  }
};

export const seedDemoSave = async () => {
  if (characters.has("demo")) {
    const character = characters.get("demo")!;
    const snapshot = character.lastSnapshotId ? snapshots.get(character.lastSnapshotId) : undefined;
    return { character, snapshot };
  }
  const snapshot = loadDemoFromDisk();
  if (!snapshot) return { character: null, snapshot: null };
  const { character } = recordSnapshot(snapshot, "sample-save.es3");
  return { character, snapshot };
};

export const listCharacters = async (): Promise<CharacterWithSnapshot[]> => {
  await seedDemoSave();
  return Array.from(characters.values()).map((character) => ({
    ...character,
    snapshot: character.lastSnapshotId ? snapshots.get(character.lastSnapshotId) : undefined,
  }));
};

export const getSnapshotForCharacter = async (uuid: string): Promise<Snapshot | null> => {
  await seedDemoSave();
  const character = characters.get(uuid);
  if (!character || !character.lastSnapshotId) return null;
  return snapshots.get(character.lastSnapshotId) ?? null;
};

export const getCharacterUploads = async (uuid: string): Promise<UploadRecord[]> => {
  await seedDemoSave();
  const character = characters.get(uuid);
  return character ? character.uploads : [];
};

export const createUploadFromFile = async (
  file: File,
  characterUuid?: string,
): Promise<{ character: CharacterRecord; upload: UploadRecord; snapshot: Snapshot }> => {
  const buffer = Buffer.from(await file.arrayBuffer());
  return createUploadFromBuffer(buffer, file.name, characterUuid);
};

export const createUploadFromBuffer = async (
  buffer: Buffer,
  filename: string,
  characterUuid?: string,
  s3Key?: string,
): Promise<{ character: CharacterRecord; upload: UploadRecord; snapshot: Snapshot }> => {
  const uuid = characterUuid ?? randomUUID();
  const snapshot = parseSaveText(buffer.toString("utf8"), { characterUuid: uuid, filename });
  return recordSnapshot(snapshot, filename, s3Key);
};

export const getCachedSnapshot = (snapshotId: string) => snapshots.get(snapshotId);
