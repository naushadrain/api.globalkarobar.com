import { Request, Response } from "express";
import multer, { FileFilterCallback } from "multer";
import path from "path";
import fs from "fs/promises";
import fsSync from "fs"; // Import the synchronous fs module for streams
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import pLimit from "p-limit";
import Logger from "../../utils/logUtils"; // You'll need to install this package

// Constants
const MAX_FILE_SIZE = 20 * 1024 * 1024; // 10MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/svg+xml",
  "application/octet-stream",
]);
const ALLOWED_FILE_EXTENSIONS = /\.(jpg|jpeg|png|svg)$/i;
const UPLOAD_PATH = path.join(process.cwd(), "public", "uploads");
const MAX_CONCURRENT_UPLOADS = 5;

// Image processing configurations
const IMAGE_CONFIGS = {
  thumbnail: { width: 150, height: 150 },
  medium: { width: 800, height: 800 },
  original: { width: 1920, height: 1080 },
};

// Function to detect image type from buffer
const detectImageType = (buffer: Buffer): string | null => {
  // Check for PNG
  if (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
  ) {
    return "image/png";
  }
  // Check for JPEG
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }
  // Check for SVG (text-based format)
  const possibleSvg = buffer.toString("ascii", 0, 100).toLowerCase();
  if (possibleSvg.includes("<svg") || possibleSvg.includes("<?xml")) {
    return "image/svg+xml";
  }
  return null;
};

// Initialize upload directories
const initializeUploadDirs = async () => {
  try {
    // Ensure the main upload directory exists
    await fs.mkdir(UPLOAD_PATH, { recursive: true });

    // Create subdirectories for different sizes
    for (const size of Object.keys(IMAGE_CONFIGS)) {
      await fs.mkdir(path.join(UPLOAD_PATH, size), { recursive: true });
    }

    Logger.info("Upload directories initialized successfully");
  } catch (error) {
    Logger.error("Failed to initialize upload directories:", error);
    throw error;
  }
};

// Initialize on startup
initializeUploadDirs().catch((err) => {
  Logger.error("Critical error during initialization:", err);
  process.exit(1);
});

// File filter function with enhanced validation
const fileFilter = async (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback,
) => {
  try {
    // Check mime type
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(
          new Error(
              `Invalid file type: ${file.mimetype}. Only JPEG, JPG, PNG, and SVG are allowed`,
          ),
      );
      return;
    }

    // Check file extension
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_FILE_EXTENSIONS.test(ext)) {
      cb(
          new Error(
              `Invalid file extension: ${ext}. Only .jpg, .jpeg, .png, and .svg are allowed`,
          ),
      );
      return;
    }

    // Additional validation can be added here
    cb(null, true);
  } catch (error) {
    Logger.error("Error in file filter:", error);
    cb(new Error("Error processing file"));
  }
};

// Optimized Sharp configuration
sharp.cache(false); // Disable sharp cache to reduce memory usage
sharp.concurrency(5); // Control CPU usage per Sharp instance

// Multer configuration using memory storage
export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

// Optimized file processing function
const processFile = async (
    fileBuffer: Buffer,
    documentType: string,
    originalMimeType: string,
): Promise<string> => {
  try {
    // Detect actual file type if it's octet-stream
    let mimeType = originalMimeType;
    if (originalMimeType === "application/octet-stream") {
      const detectedType = detectImageType(fileBuffer);
      if (!detectedType) {
        throw new Error("Invalid or unsupported image format");
      }
      mimeType = detectedType;
    }

    // Generate a unique filename
    const date = new Date();
    const fileExtension =
        mimeType === "image/svg+xml"
            ? "svg"
            : mimeType === "image/png"
                ? "png"
                : "jpg";
    const filename = `${uuidv4()}.${fileExtension}`;
    const relativePath = path.join(
        String(date.getFullYear()),
        String(date.getMonth() + 1).padStart(2, "0"),
        documentType,
        filename,
    );

    const fullPath = path.join(
        process.cwd(),
        "public",
        "documents",
        relativePath,
    );
    await fs.mkdir(path.dirname(fullPath), { recursive: true });

    if (mimeType === "image/svg+xml") {
      // SVGs don't need processing
      await fs.writeFile(fullPath, fileBuffer);
    } else {
      // Optimize Sharp processing - use toBuffer for faster processing
      const processedImage = await sharp(fileBuffer)
          .png({ quality: 100 })
          .toBuffer();

      // Write the processed image to file
      await fs.writeFile(fullPath, processedImage);
    }

    return `/documents/${relativePath}`;
  } catch (error) {
    Logger.error("Error processing file:", error);
    throw error;
  }
};

// Process multiple files with concurrency control
export const processFiles = async (
    files: Array<{ buffer: Buffer; mimetype: string }>,
    documentType: string,
): Promise<string[]> => {
  // Create concurrency limiter
  const limit = pLimit(MAX_CONCURRENT_UPLOADS);

  // Map files to limited concurrent promises
  const uploadPromises = files.map((file) =>
      limit(() => processFile(file.buffer, documentType, file.mimetype))
  );

  // Execute all promises with concurrency limit
  return Promise.all(uploadPromises);
};

// Stream upload for large files - alternative approach
export const streamUploadFile = async (
    file: Express.Multer.File,
    documentType: string
): Promise<string> => {
  const date = new Date();
  const fileExtension = path.extname(file.originalname).toLowerCase();
  const filename = `${uuidv4()}${fileExtension}`;
  const relativePath = path.join(
      String(date.getFullYear()),
      String(date.getMonth() + 1).padStart(2, "0"),
      documentType,
      filename
  );

  const fullPath = path.join(
      process.cwd(),
      "public",
      "documents",
      relativePath
  );

  await fs.mkdir(path.dirname(fullPath), { recursive: true });

  return new Promise((resolve, reject) => {
    const sharpStream = sharp();

    // Use the synchronous fs module for streams
    const writeStream = fsSync.createWriteStream(fullPath);

    // Set up the pipeline manually
    sharpStream
        .png({ quality: 100 })
        .pipe(writeStream);

    writeStream.on('finish', () => {
      resolve(`/documents/${relativePath}`);
    });

    writeStream.on('error', (err) => {
      reject(err);
    });

    // Feed the buffer to the sharp stream
    sharpStream.end(file.buffer);
  });
};