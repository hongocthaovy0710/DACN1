import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import dotenv from "dotenv";

dotenv.config();

const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY || "AIzaSyD3pkhFjDPVBu3p6bkR6mtuYGO_mHQJZJ8",
  authDomain: process.env.FIREBASE_AUTH_DOMAIN || "tripbuddy-b8b55.firebaseapp.com",
  projectId: process.env.FIREBASE_PROJECT_ID || "tripbuddy-b8b55",
  storageBucket: process.env.FIREBASE_STORAGE_BUCKET || "tripbuddy-b8b55.firebasestorage.app",
  messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || "173960925679",
  appId: process.env.FIREBASE_APP_ID || "1:173960925679:web:f4a1b6329ab457f877261a",
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
