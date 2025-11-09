import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { config as loadEnv } from "dotenv";
import { initializeApp, getApps, getApp, type FirebaseApp } from "firebase/app";
import {
  getDatabase,
  ref,
  set,
  serverTimestamp,
} from "firebase/database";
import { randomUUID } from "node:crypto";

const envFiles = [".env", ".env.local"];

for (const file of envFiles) {
  const path = resolve(process.cwd(), file);
  if (existsSync(path)) {
    loadEnv({ path });
  }
}

type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  databaseURL: string;
};

function getConfig(): FirebaseConfig {
  const config: FirebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ?? "",
    messagingSenderId:
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "",
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
    databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ?? "",
  };

  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    throw new Error(
      `Missing Firebase environment variables: ${missing.join(", ")}`
    );
  }

  return config;
}

function getFirebaseApp(): FirebaseApp {
  if (getApps().length > 0) {
    return getApp();
  }

  return initializeApp(getConfig());
}

const adjectives = [
  "Active",
  "Bold",
  "Cardio",
  "Dynamic",
  "Elite",
  "Forge",
  "Golden",
  "Heroic",
];

const nouns = [
  "Arena",
  "Bodyworks",
  "Club",
  "Fitness",
  "Gym",
  "Lab",
  "Studio",
  "Training",
];

const letters = ["A", "B", "C", "D", "E", "F", "G", "H"];
const suffixes = [
  "Collective",
  "Crew",
  "Hub",
  "Squad",
  "Alliance",
  "House",
  "Society",
  "Network",
];

async function seedBusinesses(count = 20) {
  const app = getFirebaseApp();
  const db = getDatabase(app);

  const entries = Array.from({ length: count }, (_, index) => {
    const letter = letters[index % letters.length];
    const adjective = adjectives[index % adjectives.length];
    const noun = nouns[(index + 3) % nouns.length];
    const suffix = suffixes[index % suffixes.length];
    const sequence = (index + 1).toString().padStart(2, "0");
    const name = `${letter} ${adjective} ${noun} ${sequence} ${suffix}`;
    const businessId = randomUUID();
    const emailSlug = name.replace(/\s+/g, "").toLowerCase();

    return {
      businessId,
      name,
      searchName: name.toLowerCase(),
      email: `${emailSlug}@example.com`,
      createdAt: serverTimestamp(),
    };
  });

  await Promise.all(
    entries.map((entry) =>
      set(ref(db, `businesses/${entry.businessId}`), entry)
    )
  );
}

seedBusinesses()
  .then(() => {
    console.log("Seeded businesses successfully.");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Failed to seed businesses:", error);
    process.exit(1);
  });


