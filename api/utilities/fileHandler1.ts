// Delete a file by its URL
import { processFiles } from "./multer";

export const deleteFile = async (fileUrl: string): Promise<void> => {
  try {
    if (!fileUrl) return;

    // Convert URL to filesystem path
    const relativePath = fileUrl.replace("/documents/", "");
    const fullPath = path.join(
        process.cwd(),
        "public",
        "documents",
        relativePath,
    );

    // Check if the file exists before deleting
    try {
      await fs.access(fullPath);
      await fs.unlink(fullPath);
    } catch (err: any) {
      if (err.code === "ENOENT") {
        console.log("File not found, skipping deletion.");
        return;
      }
    }
  } catch (err) {
    console.error("Error deleting file:", err);
    throw err;
  }
};

import { Request, Response, NextFunction } from "express";
import path from "path";
import fs from "fs/promises";
import { merge } from "lodash";

const parseNestedField = (fieldName: string): any => {
  const match = fieldName.match(/^(\w+)\[(\d+)\]\[(\w+)\]$/);

  if (match) {
    return {
      isNested: true,
      parent: match[1],
      index: parseInt(match[2]),
      child: match[3],
    };
  }

  return { isNested: false };
};
export const processNestedFiles = async (
    req: any,
    res: Response,
    next: NextFunction,
) => {
  try {
    if (!req.files || !Array.isArray(req.files)) return next();

    const filesMap: { [key: string]: Express.Multer.File[] } = {};
    for (const file of req.files) {
      if (!filesMap[file.fieldname]) {
        filesMap[file.fieldname] = [];
      }
      filesMap[file.fieldname].push(file);
    }

    const processedData: any = {};

    for (const [fieldName, files] of Object.entries(filesMap)) {
      const docType = req.url
          .split("/")
          .filter((segment:any) => segment && !/^[a-f\d]{24}$/i.test(segment))
          .join("");

      const urls = await processFiles(
          files.map((file) => ({
            buffer: file.buffer,
            mimetype: file.mimetype,
          })),
          docType,
      );
      // Handle array notation in fieldname (e.g., "subCategories[0][images]")
      const matches = fieldName.match(/^([^\[]+)(?:\[(\d+)\])?\[([^\]]+)\]$/);

      if (matches) {
        const [, parent, index, child] = matches;
        if (index !== undefined) {
          // Handle nested array fields
          if (!processedData[parent]) {
            processedData[parent] = [];
          }
          if (!processedData[parent][parseInt(index)]) {
            processedData[parent][parseInt(index)] = {};
          }
          processedData[parent][parseInt(index)][child] = urls;
        } else {
          // Handle nested object fields
          if (!processedData[parent]) {
            processedData[parent] = {};
          }
          processedData[parent][child] = urls;
        }
      } else {
        // Handle flat fields
        processedData[fieldName] = urls;
      }
    }

    // Merge processed data with existing body
    req.body = merge({}, req.body, processedData);
    next();
  } catch (error) {
    next(error);
  }
};
export const processFilesMiddleware = async (
    req: Request,
    res: Response,
    next: NextFunction,
) => {
  try {
    // If no files are uploaded, skip processing
    if (!req.files || !Array.isArray(req.files)) return next();

    // Group files by field name
    const filesMap: { [key: string]: Express.Multer.File[] } = {};
    for (const file of req.files) {
      if (!filesMap[file.fieldname]) {
        filesMap[file.fieldname] = [];
      }
      filesMap[file.fieldname].push(file);
    }

    // Object to hold processed data
    const processedData: any = {};

    // Process each field
    for (const [fieldName, files] of Object.entries(filesMap)) {
      const parsed = parseNestedField(fieldName);
      const segments = req.url
          .split("/")
          .filter((segment) => segment && !/^[a-f\d]{24}$/i.test(segment));
      let docType = "";
      segments.forEach((segment) => {
        docType += segment;
      });

      // Process files and get URLs
      const urls = await processFiles(
          files.map((file) => ({ buffer: file.buffer, mimetype: file.mimetype })),
          docType,
      );

      // Attach URLs to processedData
      if (parsed.isNested && parsed.parent) {
        // Create the nested structure
        const nestedStructure = {
          [parsed.parent]: [
            {
              [parsed.child]: urls,
            },
          ],
        };

        // Merge the nested structure into processedData
        merge(processedData, nestedStructure);
      } else {
        // For top-level fields, check if the field is an array
        if (files.length === 1) {
          // If there's only one file, save it directly (not in an array)
          processedData[fieldName] = urls[0];
        } else {
          // If there are multiple files, save them in an array
          processedData[fieldName] = urls;
        }
      }
    }

    // Merge processedData into req.body
    req.body = merge(req.body, processedData);
    next();
  } catch (error) {
    next(error);
  }
};

export const cleanupUploadedFilesOnError = async (
    req: any,
    res: Response,
    next: NextFunction,
) => {
  // Array to store the URLs of the uploaded files
  const uploadedFiles: string[] = [];

  // Function to add a file URL to the uploadedFiles array
  const trackUploadedFile = (fileUrl: string) => {
    uploadedFiles.push(fileUrl);
  };

  // Function to delete all tracked files
  const deleteUploadedFiles = async () => {
    for (const fileUrl of uploadedFiles) {
      try {
        await deleteFile(fileUrl);
      } catch (err) {
        console.error(`Error deleting file ${fileUrl}:`, err);
      }
    }
  };

  // Attach the trackUploadedFile function to the request object
  req.trackUploadedFile = trackUploadedFile;

  // Override the res.send method to delete files if an error occurs
  const originalSend = res.send;
  res.send = function (body?: any): any {
    if (res.statusCode >= 400) {
      // If the response status code indicates an error, delete the uploaded files
      deleteUploadedFiles().catch((err) => {
        console.error("Error during cleanup of uploaded files:", err);
      });
    }
    return originalSend.call(this, body);
  };

  // Handle errors in the middleware chain
  try {
    next();
    return;
  } catch (error) {
    // If an error occurs, delete the uploaded files
    await deleteUploadedFiles();
    next(error);
  }
};
