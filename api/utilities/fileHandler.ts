import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs/promises";
import sharp from "sharp";

interface DocumentConfig {
  maxSize?: number;
  allowedTypes?: string[];
  compressionQuality?: number;
}

interface ProcessedDocument {
  url: string;
  path: string;
}

interface DocumentInput {
  profileImage?: string;
  personalIdentity?: string[];
  otherDocuments?: Array<{
    documentType: string;
    documentImages: string[];
  }>;
}

interface ProcessedDocuments {
  profileImage?: string;
  personalIdentity?: string[];
  otherDocuments?: Array<{
    documentType: string;
    documentImages: string[];
  }>;
}

const DEFAULT_CONFIG: DocumentConfig = {
  maxSize: 5 * 1024 * 1024,
  allowedTypes: ["image/jpeg", "image/png", "image/webp"],
  compressionQuality: 80,
};

const getPublicUrl = (relativePath: string): string =>
  `/documents/${relativePath}`;

const processBase64 = async (
  base64Data: string,
  documentType: string,
  config: DocumentConfig = DEFAULT_CONFIG
): Promise<ProcessedDocument> => {
  //check if base64 is a url
  if (base64Data.startsWith("https") || base64Data.startsWith("/")) {
    return {
      url: "",
      path: "",
    };
  }
  const matches = base64Data.match(/^data:([A-Za-z-+/]+);base64,(.+)$/);
  if (!matches) throw new Error("Invalid base64 format");

  const [, mimeType, base64String] = matches;

  if (config.allowedTypes && !config.allowedTypes.includes(mimeType)) {
    throw new Error(`Unsupported file type: ${mimeType}`);
  }

  const buffer = Buffer.from(base64String, "base64");
  if (config.maxSize && buffer.length > config.maxSize) {
    throw new Error("File size exceeds limit");
  }

  const processedBuffer = await sharp(buffer)
    .jpeg({ quality: config.compressionQuality })
    .toBuffer();

  const date = new Date();
  const relativePath = path.join(
    String(date.getFullYear()),
    String(date.getMonth() + 1).padStart(2, "0"),
    documentType,
    `${uuidv4()}.jpg`
  );

  const fullPath = path.join(
    process.cwd(),
    "public",
    "documents",
    relativePath
  );
  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, processedBuffer);

  return {
    url: getPublicUrl(relativePath),
    path: relativePath,
  };
};

export const DocumentHandler = {
  async processDocuments(
    documents: DocumentInput
  ): Promise<ProcessedDocuments> {
    const result: ProcessedDocuments = {};

    if (documents.profileImage) {
      const processed = await processBase64(documents.profileImage, "profile");
      result.profileImage = processed.url;
    }
    console.log(documents, "documents");
    console.log(result, "result");

    if (Array.isArray(documents.personalIdentity)) {
      result.personalIdentity = await Promise.all(
        documents.personalIdentity.map((base64) =>
          processBase64(base64, "identity").then((processed) => processed.url)
        )
      );
    }

    if (Array.isArray(documents.otherDocuments)) {
      result.otherDocuments = await Promise.all(
        documents.otherDocuments.map(async (doc) => ({
          documentType: doc.documentType,
          documentImages: await Promise.all(
            doc.documentImages.map((base64) =>
              processBase64(base64, doc.documentType).then(
                (processed) => processed.url
              )
            )
          ),
        }))
      );
    }

    return result;
  },
  async processLeaveDocument(base64Data: string): Promise<string> {
    const processed = await processBase64(base64Data, "leave");
    return processed.url;
  },
  async deleteDocument(documentUrl: string): Promise<void> {
    try {
      if (!documentUrl) return;
      const relativePath = documentUrl.replace("/documents/", "");
      const fullPath = path.join(
        process.cwd(),
        "public",
        "documents",
        relativePath
      );

      // Check if the file exists before attempting to delete it
      try {
        await fs.access(fullPath);
        await fs.unlink(fullPath);
      } catch (accessErr: any) {
        if (accessErr.code === "ENOENT") {
          console.log("File not found, skipping deletion.");
          return;
        }
        throw accessErr;
      }
    } catch (err: any) {
      console.error(err);
      throw new Error(
        err.message || "An error occurred while deleting the document."
      );
    }
  },
};
