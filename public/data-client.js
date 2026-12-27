import { FIREBASE_CONFIG, isFirebaseConfigured } from "./firebase-config.js";
import { SAMPLE_QUESTIONS } from "./sample-bank.js";

const packCache = new Map();
let dbPromise = null;
let fsModulePromise = null;

async function getFirestoreHandle() {
  if (!dbPromise) {
    dbPromise = (async () => {
      const appMod = await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js");
      const fsMod = await import("https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js");
      fsModulePromise = fsMod;
      const app = appMod.initializeApp(FIREBASE_CONFIG);
      return fsMod.getFirestore(app);
    })();
  }
  const db = await dbPromise;
  return { db, fs: fsModulePromise };
}

function buildLocalCatalog() {
  const categories = {};
  for (const item of SAMPLE_QUESTIONS) {
    categories[item.c] = (categories[item.c] || 0) + 1;
  }
  return {
    source: "local",
    totalVerified: SAMPLE_QUESTIONS.length,
    packSize: SAMPLE_QUESTIONS.length,
    packIds: ["pack_001"],
    categories,
  };
}

export async function loadCatalog() {
  if (!isFirebaseConfigured()) {
    return buildLocalCatalog();
  }
  const { db, fs } = await getFirestoreHandle();
  const snap = await fs.getDoc(fs.doc(db, "meta", "catalog"));
  if (!snap.exists()) {
    throw new Error("The test catalog is currently unavailable.");
  }
  const data = snap.data();
  return {
    source: "cloud",
    totalVerified: data.total_verified || 0,
    packSize: data.pack_size || 50,
    packIds: Array.isArray(data.pack_ids) ? data.pack_ids : [],
    categories: data.categories || {},
  };
}

export async function loadExamPack(packId) {
  if (packCache.has(packId)) {
    return packCache.get(packId);
  }
  if (!isFirebaseConfigured()) {
    const pack = {
      id: "pack_001",
      questions: SAMPLE_QUESTIONS.map((q) => ({ ...q, o: [...q.o] })),
    };
    packCache.set(packId, pack);
    return pack;
  }
  const { db, fs } = await getFirestoreHandle();
  const snap = await fs.getDoc(fs.doc(db, "exam_packs", packId));
  if (!snap.exists()) {
    throw new Error("This practice set could not be loaded.");
  }
  const data = snap.data();
  const pack = {
    id: data.id || packId,
    questions: Array.isArray(data.questions) ? data.questions : [],
  };
  packCache.set(packId, pack);
  return pack;
}
