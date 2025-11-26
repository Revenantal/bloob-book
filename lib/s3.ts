import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const region = process.env.AWS_REGION;
const bucket = process.env.S3_BUCKET;

if (!region || !bucket) {
  console.warn("AWS_REGION or S3_BUCKET is not configured; S3 uploads will fail.");
}

const client =
  region && bucket
    ? new S3Client({
        region,
      })
    : null;

const streamToBuffer = async (stream: AsyncIterable<Uint8Array | string>) => {
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
};

export const uploadToS3 = async (key: string, body: Buffer, contentType?: string) => {
  if (!client || !bucket) {
    throw new Error("S3 is not configured. Set AWS_REGION and S3_BUCKET.");
  }

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType ?? "application/octet-stream",
      // No ACL set to keep bucket private.
    }),
  );

  return key;
};

export const getObjectBuffer = async (key: string): Promise<Buffer> => {
  if (!client || !bucket) {
    throw new Error("S3 is not configured. Set AWS_REGION and S3_BUCKET.");
  }

  const res = await client.send(
    new GetObjectCommand({
      Bucket: bucket,
      Key: key,
    }),
  );

  if (!res.Body) {
    throw new Error(`Missing body for S3 object ${key}`);
  }

  return streamToBuffer(res.Body);
};

export const getBucketName = () => bucket;
