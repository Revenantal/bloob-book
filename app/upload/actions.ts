"use server";
"use server";

import { randomUUID } from "node:crypto";
import { getObjectBuffer, uploadToS3 } from "@/lib/s3";
import { createUploadFromBuffer } from "@/lib/store";

const MAX_UPLOAD_MB = Number(process.env.MAX_UPLOAD_MB ?? 10);

export const uploadSave = async (formData: FormData) => {
  const file = formData.get("file");

  if (!file || !(file instanceof File)) {
    return { error: "Upload a .es3 file to continue." };
  }

  if (!file.name.toLowerCase().endsWith(".es3")) {
    return { error: "Only .es3 files are supported." };
  }

  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) {
    return { error: `File exceeds ${MAX_UPLOAD_MB} MB limit.` };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const characterUuid = randomUUID();
    const s3Key = `uploads/${characterUuid}/${Date.now()}-${file.name}`;

    await uploadToS3(s3Key, buffer, file.type);

    // Parse from the stored object to ensure snapshots come from S3.
    const objectBuffer = await getObjectBuffer(s3Key);
    const { character } = await createUploadFromBuffer(
      objectBuffer,
      file.name,
      characterUuid,
      s3Key,
    );

    return { ok: true, characterUuid: character.uuid, s3Key };
  } catch (error) {
    console.error(error);
    return { error: "Failed to parse save. Check the file and try again." };
  }
};

export const uploadLimitMb = MAX_UPLOAD_MB;
