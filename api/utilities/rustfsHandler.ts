import {
  S3Client,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { v4 as uuidv4 } from "uuid";

const fileServerUrl=process.env.FILE_SERVER_ENDPOINT || ""
const fileServerAccessKey=process.env.ACCESS_KEY || ""
const fileServerSecrets=process.env.SECRET_KEY || ""
const fileServerBucket=process.env.BUCKET_NAME || ""

const s3 = new S3Client({
  region: "us-east-1",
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

const uploadBase64Image = async (base64: string) => {
  const { buffer, mimeType } = base64ToBuffer(base64);

  const fileExt = mimeType.split("/")[1];
  const fileName = `${uuidv4()}.${fileExt}`;

  const command = new PutObjectCommand({
    Bucket: fileServerBucket,
    Key: fileName,
    Body: buffer,
    ContentType: mimeType,
  });

  await s3.send(command);

  return {
    url: `${fileServerUrl}/${fileServerBucket}/${fileName}`,
  };
};

const uploadMultipleImages = async (base64Strings: string[]) => {
  const uploadPromises = base64Strings.map((base64) => uploadBase64Image(base64));

  return await Promise.all(uploadPromises);
};

export { uploadBase64Image, uploadMultipleImages };