import { Router, Request, Response } from "express";
import { Readable } from "stream";
import { GetObjectCommand } from "@aws-sdk/client-s3";
import Logger from "../../utils/logUtils";
import { s3, fileServerBucket } from "./rustfsHandler";

// Serves files from the private Wasabi bucket through the API:
//   GET /api/v1/en/files/<key>
// Used because the Wasabi account does not allow public objects. Set
// FILE_PUBLIC_URL=<api base>/api/v1/en/files so saved URLs point here.
//
// Mounted in app.ts BEFORE the global middleware on purpose: image loads
// must not count against the API rate limits, and helmet's default
// Cross-Origin-Resource-Policy (same-origin) would stop the frontend
// (a different domain) from displaying them.
const router = Router();

const SAFE_KEY = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

router.get("/:key", async (req: Request, res: Response) => {
  const { key } = req.params;
  if (!SAFE_KEY.test(key) || key.includes("..")) {
    res.status(400).json({ success: false, message: "Invalid file name" });
    return;
  }

  try {
    const obj = await s3.send(
      new GetObjectCommand({
        Bucket: fileServerBucket,
        Key: key,
        IfNoneMatch: req.headers["if-none-match"],
      })
    );

    res.setHeader("Content-Type", obj.ContentType || "application/octet-stream");
    if (obj.ContentLength !== undefined) res.setHeader("Content-Length", String(obj.ContentLength));
    if (obj.ETag) res.setHeader("ETag", obj.ETag);
    if (obj.LastModified) res.setHeader("Last-Modified", obj.LastModified.toUTCString());
    // Replaced images get a new ?v= in their URL, so caching for a day is safe.
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("X-Content-Type-Options", "nosniff");

    (obj.Body as Readable).on("error", (err) => {
      Logger.error("File stream error:", err);
      res.destroy(err);
    }).pipe(res);
  } catch (err: any) {
    const status = err?.$metadata?.httpStatusCode;
    if (status === 304) {
      res.status(304).end();
    } else if (err?.name === "NoSuchKey" || status === 404) {
      res.status(404).json({ success: false, message: "File not found" });
    } else {
      Logger.error("File fetch error:", err);
      res.status(502).json({ success: false, message: "Could not load file" });
    }
  }
});

export default router;
