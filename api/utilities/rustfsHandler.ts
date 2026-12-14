import {
  S3Client,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";

// S3-compatible storage (Wasabi). WASABI_* take priority; FILE_SERVER_ENDPOINT
// is the old MinIO setting, kept as a fallback.
const fileServerUrl = (process.env.WASABI_ENDPOINT || process.env.FILE_SERVER_ENDPOINT || "").replace(/\/+$/, "");
const fileServerRegion = process.env.WASABI_REGION || "us-east-1";
const fileServerAccessKey = process.env.ACCESS_KEY || "";
const fileServerSecrets = process.env.SECRET_KEY || "";
const fileServerBucket = process.env.BUCKET_NAME || "";

// Base of the URL saved in the database. Set FILE_PUBLIC_URL to serve files
// from your own domain / CDN (e.g. https://files.globalkarobar.com) instead
// of the raw Wasabi URL.
const publicBaseUrl = (process.env.FILE_PUBLIC_URL || `${fileServerUrl}/${fileServerBucket}`).replace(/\/+$/, "");

const s3 = new S3Client({
  region: fileServerRegion,
  endpoint: fileServerUrl,
  forcePathStyle: true,
  credentials: {
    accessKeyId: fileServerAccessKey,
    secretAccessKey: fileServerSecrets,
  },
});

const base64ToBuffer = (base64: string) => {
  const matches = base64.match(/^data:(.+);base64,(.+)$/);
  if (!matches) throw new Error("Invalid base64 string");

  const mimeType = matches[1];
  const buffer = Buffer.from(matches[2], "base64");

  return { buffer, mimeType };
};

/**
 * Returns the object key if `url` points to a file in the current bucket,
 * otherwise null (e.g. old MinIO URLs, local /documents paths, empty).
 */
const knownPrefixes = Array.from(
  new Set([`${publicBaseUrl}/`, `${fileServerUrl}/${fileServerBucket}/`])
);

const getKeyFromUrl = (url?: string | null): string | null => {
  if (!url || typeof url !== "string") return null;
  // Accept both the public URL (e.g. the API proxy) and the raw bucket URL.
  const prefix = knownPrefixes.find((p) => url.startsWith(p));
  if (!prefix) return null;
  const key = url.slice(prefix.length).split(/[?#]/)[0];
  return key || null;
};

/**
 * Uploads a base64 image. If `existingUrl` is a file in the current bucket,
 * the new image overwrites that same file (same path) instead of creating a
 * new one. A `?v=` timestamp is added to the returned URL so apps and CDNs
 * don't keep showing the cached old image.
 */
const uploadBase64Image = async (base64: string, existingUrl?: string | null) => {
  const { buffer, mimeType } = base64ToBuffer(base64);

  const existingKey = getKeyFromUrl(existingUrl);
  const fileExt = mimeType.split("/")[1];
  const fileName = existingKey || `${uuidv4()}.${fileExt}`;

  const command = new PutObjectCommand({
    Bucket: fileServerBucket,
    Key: fileName,
    Body: buffer,
    ContentType: mimeType,
  });

  await s3.send(command);

  const url = `${publicBaseUrl}/${fileName}`;
  return {
    url: existingKey ? `${url}?v=${Date.now()}` : url,
  };
};

const uploadMultipleImages = async (base64Strings: string[]) => {
  const uploadPromises = base64Strings.map((base64) => uploadBase64Image(base64));

  return await Promise.all(uploadPromises);
};

export { uploadBase64Image, uploadMultipleImages, getKeyFromUrl, s3, fileServerBucket };
