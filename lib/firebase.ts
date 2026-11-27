import { getApp, getApps, initializeApp } from "firebase/app";
import { getFirestore, type Firestore } from "firebase/firestore";

/** Lazy so a missing config does not crash at import (e.g. during build). */
export function getDb(): Firestore {
  // Literal process.env.NEXT_PUBLIC_* access so Next inlines the values.
  const vars = {
    NEXT_PUBLIC_FIREBASE_API_KEY: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    NEXT_PUBLIC_FIREBASE_PROJECT_ID: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET:
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    NEXT_PUBLIC_FIREBASE_APP_ID: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  const missing = Object.entries(vars)
    .filter(([, value]) => !value)
    .map(([name]) => name);
  if (missing.length > 0) {
    throw new Error(
      `Missing Firebase configuration: ${missing.join(", ")}. Set them in .env.local.`,
    );
  }

  const app = getApps().length
    ? getApp()
    : initializeApp({
        apiKey: vars.NEXT_PUBLIC_FIREBASE_API_KEY,
        authDomain: vars.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
        projectId: vars.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        storageBucket: vars.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        messagingSenderId: vars.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
        appId: vars.NEXT_PUBLIC_FIREBASE_APP_ID,
      });
  return getFirestore(app);
}
