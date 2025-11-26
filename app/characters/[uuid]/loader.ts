import { notFound } from "next/navigation";
import { getCharacterUploads, getSnapshotForCharacter } from "@/lib/store";
import type { Snapshot, UploadRecord } from "@/lib/types";

export const loadCharacterData = async (
  uuid: string,
): Promise<{ snapshot: Snapshot; uploads: UploadRecord[] }> => {
  const snapshot = await getSnapshotForCharacter(uuid);
  if (!snapshot) notFound();
  const uploads = await getCharacterUploads(uuid);
  return { snapshot, uploads };
};
