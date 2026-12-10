import admin from "firebase-admin";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const projectId = process.env.FIREBASE_PROJECT_ID || "tripbuddy-b8b55";
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH 
  ? path.resolve(process.env.FIREBASE_SERVICE_ACCOUNT_PATH)
  : path.resolve(process.cwd(), "serviceAccountKey.json");

if (!admin.apps.length) {
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, "utf8"));
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: projectId,
    });
    console.log("Firebase Admin initialized with service account key.");
  } else {
    // Initialize with application default or projectId
    admin.initializeApp({
      projectId: projectId,
    });
    console.log(`Firebase Admin initialized with projectId: ${projectId}`);
  }
}

export const db = admin.firestore();

export async function verifyFirebaseCredentials() {
  const credential = admin.app().options.credential;
  if (!credential) {
    throw new Error("Firebase Admin credentials are unavailable.");
  }

  await credential.getAccessToken();
}

export default admin;
