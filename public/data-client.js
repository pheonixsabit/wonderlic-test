import { FIREBASE_CONFIG, isFirebaseConfigured } from "./firebase-config.js";
import { SAMPLE_QUESTIONS } from "./sample-bank.js";

const packCache = new Map();
const usedPackIds = new Set();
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

function shuffleIds(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickRandomPackIds(allPackIds, count) {
  if (allPackIds.length <= count) return shuffleIds(allPackIds);
  let unseen = allPackIds.filter((id) => !usedPackIds.has(id));
  if (unseen.length < count) {
    usedPackIds.clear();
    unseen = [...allPackIds];
  }
  const picked = shuffleIds(unseen).slice(0, count);
  for (const id of picked) usedPackIds.add(id);
  return picked;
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

export async function loadRandomPool(catalog, desiredCount, categoryFilter) {
  const allPackIds = Array.isArray(catalog?.packIds) ? catalog.packIds : [];
  if (allPackIds.length <= 1 || !isFirebaseConfigured()) {
    const pack = await loadExamPack(allPackIds[0] || "pack_001");
    const qs = categoryFilter === "all"
      ? pack.questions
      : pack.questions.filter((q) => q.c === categoryFilter);
    return qs.map((q) => ({ ...q, o: [...q.o] }));
  }

  // Pull 3 random packs for mixed exams (keeps reads low while randomizing across the full bank).
  // For single-category drills, pull additional random packs until enough items are gathered (cap 6).
  const initialCount = Math.min(allPackIds.length, categoryFilter === "all" ? 3 : 4);
  const maxPacks = Math.min(allPackIds.length, categoryFilter === "all" ? 3 : 6);
  const orderedIds = pickRandomPackIds(allPackIds, maxPacks);

  const seen = new Set();
  const pool = [];

  for (let i = 0; i < orderedIds.length; i++) {
    const pack = await loadExamPack(orderedIds[i]);
    for (const q of pack.questions) {
      if (seen.has(q.id)) continue;
      if (categoryFilter === "all" || q.c === categoryFilter) {
        seen.add(q.id);
        pool.push({ ...q, o: [...q.o] });
      }
    }
    if (i + 1 >= initialCount && pool.length >= desiredCount) {
      break;
    }
  }
  return pool;
}
