import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "video/mp4": "mp4",
  "video/webm": "webm",
};
const MAX_BYTES = 20 * 1024 * 1024;

export const uploadDir = () => path.resolve(process.env.UPLOAD_DIR ?? "./uploads");

let s3: S3Client | null = null;
const s3Configured = () => !!(process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_PUBLIC_URL);

/** Stores an uploaded file in S3/R2 if configured, otherwise on local disk. Returns a public URL. */
export async function storeUpload(file: File): Promise<string> {
  const ext = ALLOWED[file.type];
  if (!ext) throw new Error("جۆری فایل ڕێگەپێدراو نییە (JPG, PNG, WEBP, MP4)");
  if (file.size > MAX_BYTES) throw new Error("قەبارەی فایل زۆر گەورەیە (زۆرترین ٢٠MB)");

  const key = `products/${new Date().toISOString().slice(0, 7)}/${randomBytes(12).toString("hex")}.${ext}`;
  const body = Buffer.from(await file.arrayBuffer());

  if (s3Configured()) {
    s3 ??= new S3Client({
      region: process.env.S3_REGION ?? "auto",
      endpoint: process.env.S3_ENDPOINT || undefined,
      credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID!, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY! },
    });
    await s3.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET!, Key: key, Body: body, ContentType: file.type,
      CacheControl: "public, max-age=31536000, immutable",
    }));
    return `${process.env.S3_PUBLIC_URL!.replace(/\/$/, "")}/${key}`;
  }

  const full = path.join(uploadDir(), key);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, body);
  return `/media/${key}`;
}

export const storageMode = () => (s3Configured() ? "S3 / R2" : "Local disk");
