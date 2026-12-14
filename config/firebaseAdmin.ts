import "dotenv/config";
import fs from "fs";
import path from "path";
import admin from "firebase-admin";

// The service account key is a secret and is not committed to git, so it is
// read at runtime instead of being imported (an import makes `tsc` fail on
// any machine without the file, and copies the key into dist/).
// Set FIREBASE_SERVICE_ACCOUNT_PATH in .env; defaults to config/serviceAccountKey.json.
const keyPath = path.resolve(
  process.cwd(),
  process.env.FIREBASE_SERVICE_ACCOUNT_PATH || "config/serviceAccountKey.json"
);

if (!fs.existsSync(keyPath)) {
  throw new Error(
    `Firebase service account key not found at ${keyPath}. ` +
      `Copy serviceAccountKey.json there or set FIREBASE_SERVICE_ACCOUNT_PATH in .env.`
  );
}

const serviceAccount = JSON.parse(fs.readFileSync(keyPath, "utf8"));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
});

export { admin };
