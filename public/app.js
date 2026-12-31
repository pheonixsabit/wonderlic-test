import { loadCatalog, loadRandomPool } from "./data-client.js";
import { SUPPORT_CONFIG } from "./support-config.js";

const HISTORY_KEY = "wonderlic_practice_history_v1";
const LAST_IDS_KEY = "wonderlic_last_question_ids_v1";
const SEEN_IDS_KEY = "wonderlic_seen_question_ids_v1";
const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];
const RELEASE_NOTES = [
  {
    version: "v1.0.0",
    date: "December 30, 2026",
    summary: "First public release of the Wonderlic Practice Test web app.",
    items: [
      "Live 1,500-question cloud bank (30 balanced 50-question exam packs) across Verbal, Numerical, Logic, Clerical, Spatial, and General categories.",
      "Dedicated Full Test Practice mode (50 questions, 12:00 timed exam ramping from easier to harder), plus Quick Sprint and untimed Category Drill with instant explanations.",
      "Persistent full-cycle browser rotation keeps 45–50 fresh questions on every retake with zero back-to-back repeats across the 1,500-question bank.",
      "Modernized educational UI with crisp vector background art, translucent top bar, icon-badged mode cards, category proportion bars, elevated exam panel, difficulty pips, smart 2-column options, and a Question Map legend.",
      "Built-in Web Audio timer reminders: one gentle ping at 15 s left, countdown ticks at 5–3 s, and constant rapid pinging for the final 2 seconds (with a mute toggle).",
      "Keyboard shortcuts (1–4 / A–D, Arrow keys, Enter, F to flag), results breakdown with projected /50 score, answer review filters, Retry missed, and private local attempt history.",
    ],
  },
  {
    version: "Beta 4",
    date: "December 30, 2026",
    summary: "Connected the full 1,500-question cloud bank (30 balanced 50-question exam packs).",
    items: [
      "Connected GitHub Pages to the live Cloud Firestore free-tier backend with 1,500 verified unique questions across Verbal, Numerical, Logic, Clerical, Spatial, and General categories.",
      "Every Full Test Practice session draws 50 balanced questions (12:00 timed exam, ramping from easier to harder) while keeping the full private database out of the public repository.",
      "Persistent browser-level rotation tracks seen questions and packs across retakes so users see 45–50 fresh questions every exam with zero back-to-back repeats across the full 1,500-question cycle.",
      "Kept read-only public security rules enforcing point lookups only (no collection listing or client writes).",
    ],
  },
  {
    version: "Beta 3",
    date: "December 30, 2026",
    summary: "Dedicated Full Test Practice (50 questions, 12:00) and persistent full-cycle question rotation.",
    items: [
      "Renamed Timed Test to Full Test Practice, locked to a full 50-question, 12-minute mixed exam across all categories (ramping from easier to harder).",
      "Moved category filtering exclusively to Quick Sprint and Category Drill so Full Test Practice always covers the full exam format.",
      "Expanded the built-in practice bank from 15 to 100 original 4-option questions (24 Verbal, 24 Numerical, 20 Logic, 16 Clerical, 16 Spatial) so every consecutive 50-question exam rotates all 50 questions with zero repeats.",
      "Added persistent browser-level rotation tracking (localStorage) for both seen question IDs and pack IDs, keeping 45–50 fresh questions per exam across retakes on the full 1,500-question cloud bank with zero back-to-back repeats.",
    ],
  },
  {
    version: "Beta 2",
    date: "December 30, 2026",
    summary: "Random per-category test assembly and live category totals.",
    items: [
      "Every new test now pulls fresh random questions proportionally from each category while avoiding repeats from the immediately preceding attempt.",
      "Answer choices shuffle automatically on each draw (keeping fixed option pairs like True/False in their natural order).",
      "Timed Test continues to ramp difficulty from easier to harder items; Quick Sprint and Category Drill stay fully shuffled.",
      "Added a live Questions by category breakdown directly on the Practice screen.",
    ],
  },
  {
    version: "Beta 1",
    date: "December 30, 2026",
    summary: "First public beta of the Wonderlic practice app.",
    items: [
      "Three practice modes: Timed Test (14.4 s per question pace), Quick Sprint (up to 10 timed questions), and Category Drill (untimed with instant explanations).",
      "Focused exam workspace with a live countdown timer, progress bar, question flagging, collapsible question map, and inline finish confirmation when questions are unanswered.",
      "Keyboard shortcuts: press 1 to 4 (or A to D) to pick an answer, Arrow keys to move, Enter to advance, and F to flag.",
      "Results and review view with raw score, projected /50 score, elapsed time, average pace, category breakdown, review filters, and Retry missed.",
      "Private attempt history saved locally in your browser with inline clear confirmation.",
      "Includes 15 original 4-option questions across Verbal, Numerical, Logic, Clerical, and Spatial categories.",
    ],
  },
];
const CATEGORY_LABELS = {
  verbal: "Verbal",
  numerical: "Numerical",
  logic: "Logic",
  clerical: "Clerical",
  spatial: "Spatial",
  general: "General",
};

const MODES = {
  full: {
    id: "full",
    label: "Full Test Practice",
    badge: "50 Q · 12:00",
    icon: "clock",
    meta: "Full timed exam across all categories",
    defaultLimit: 50,
    secondsPerQuestion: 14.4,
    instantFeedback: false,
  },
  sprint: {
    id: "sprint",
    label: "Quick Sprint",
    badge: "10 Q · Timed",
    icon: "bolt",
    meta: "Fast warm-up pace on any topic",
    defaultLimit: 10,
    secondsPerQuestion: 14.4,
    instantFeedback: false,
  },
  drill: {
    id: "drill",
    label: "Category Drill",
    badge: "Untimed",
    icon: "layers",
    meta: "Instant explanations as you answer",
    defaultLimit: 10,
    secondsPerQuestion: 0,
    instantFeedback: true,
  },
};

function svgIcon(name, cls = "ui-icon") {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("class", cls);
  svg.setAttribute("aria-hidden", "true");

  const paths = {
    clock: ['<circle cx="12" cy="12" r="9"/>', '<polyline points="12 7 12 12 15 14"/>'],
    bolt: ['<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>'],
    layers: ['<polygon points="12 2 2 7 12 12 22 7 12 2"/>', '<polyline points="2 17 12 22 22 17"/>', '<polyline points="2 12 12 17 22 12"/>'],
    flag: ['<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/>', '<line x1="4" y1="22" x2="4" y2="15"/>'],
    grid: ['<rect x="3" y="3" width="7" height="7" rx="1"/>', '<rect x="14" y="3" width="7" height="7" rx="1"/>', '<rect x="14" y="14" width="7" height="7" rx="1"/>', '<rect x="3" y="14" width="7" height="7" rx="1"/>'],
    arrowLeft: ['<line x1="19" y1="12" x2="5" y2="12"/>', '<polyline points="12 19 5 12 12 5"/>'],
    arrowRight: ['<line x1="5" y1="12" x2="19" y2="12"/>', '<polyline points="12 5 19 12 12 19"/>'],
    check: ['<polyline points="20 6 9 17 4 12"/>'],
    info: ['<circle cx="12" cy="12" r="9"/>', '<line x1="12" y1="16" x2="12" y2="12"/>', '<line x1="12" y1="8" x2="12.01" y2="8"/>'],
    volume: ['<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>', '<path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>', '<path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>'],
    volumeOff: ['<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>', '<line x1="23" y1="9" x2="17" y2="15"/>', '<line x1="17" y1="9" x2="23" y2="15"/>'],
    heart: ['<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>'],
    close: ['<line x1="18" y1="6" x2="6" y2="18"/>', '<line x1="6" y1="6" x2="18" y2="18"/>'],
    copy: ['<rect x="9" y="9" width="13" height="13" rx="2"/>', '<path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'],
    qr: ['<rect x="3" y="3" width="7" height="7" rx="1"/>', '<rect x="14" y="3" width="7" height="7" rx="1"/>', '<rect x="3" y="14" width="7" height="7" rx="1"/>', '<path d="M14 14h3v3h-3zM20 14v3h-3M14 20h7"/>'],
  };
  svg.innerHTML = (paths[name] || paths.info).join("");
  return svg;
}

function timerUrgencyClass(secs, limitSec) {
  if (!limitSec || limitSec <= 0) return "";
  if (secs <= 30) return "is-critical";
  if (secs <= Math.min(120, Math.round(limitSec * 0.2))) return "is-warning";
  return "";
}

const state = {
  route: "practice",
  catalog: null,
  catalogLoading: true,
  catalogError: null,

  mode: "full",
  selectedCategory: "all",
  lastQuestionIds: readLastQuestionIds(),
  seenQuestionIds: readSeenQuestionIds(),

  // Active exam state
  session: null,
  timerId: null,
  finalPingId: null,
  audioCtx: null,
  soundEnabled: true,
  questionStartedAt: 0,
  showFinishConfirm: false,
  showNavigator: false,
  startError: null,
  starting: false,

  // Results state
  lastResult: null,
  reviewFilter: "all",
  confirmClearHistory: false,

  // Support modal state
  showSupportModal: false,
  selectedSupportAmount: "Any amount",
  supportCopied: false,
  supportQrMissing: false,
};

const root = document.getElementById("app-root");
const seoGuide = document.getElementById("seo-guide");
const navPractice = document.getElementById("nav-practice");
const navHistory = document.getElementById("nav-history");
const navSupport = document.getElementById("nav-support");
const navReleases = document.getElementById("nav-releases");
const sessionPill = document.getElementById("session-pill");

const ROUTE_TITLES = {
  practice: "Free Wonderlic Practice Test — 50 Timed Questions in 12 Minutes",
  exam: "Exam in Progress — Wonderlic Practice Test",
  results: "Test Results — Wonderlic Practice Test",
  history: "Attempt History — Wonderlic Practice Test",
  releases: "Release Notes — Wonderlic Practice Test",
};

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "className") node.className = v;
    else if (k === "textContent") node.textContent = v;
    else if (k.startsWith("on") && typeof v === "function") {
      node.addEventListener(k.slice(2).toLowerCase(), v);
    } else if (v === true) {
      node.setAttribute(k, "");
    } else {
      node.setAttribute(k, String(v));
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) {
      for (const c of child) {
        if (c !== null && c !== undefined && c !== false) {
          node.append(typeof c === "string" ? document.createTextNode(c) : c);
        }
      }
    } else {
      node.append(typeof child === "string" ? document.createTextNode(child) : child);
    }
  }
  return node;
}

function formatClock(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

function formatPace(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return "0.0 s";
  return `${seconds.toFixed(1)} s`;
}

function catLabel(cat) {
  return CATEGORY_LABELS[cat] || (cat ? cat.charAt(0).toUpperCase() + cat.slice(1) : "General");
}

function packLabel(packId, index) {
  return `Practice Set ${index + 1}`;
}

function readHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveHistory(items) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function readLastQuestionIds() {
  try {
    const raw = localStorage.getItem(LAST_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function saveLastQuestionIds(idSet) {
  try {
    localStorage.setItem(LAST_IDS_KEY, JSON.stringify([...idSet]));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function readSeenQuestionIds() {
  try {
    const raw = localStorage.getItem(SEEN_IDS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed) : new Set();
  } catch {
    return new Set();
  }
}

function saveSeenQuestionIds(idSet) {
  try {
    localStorage.setItem(SEEN_IDS_KEY, JSON.stringify([...idSet]));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function stopFinalPings() {
  if (state.finalPingId !== null) {
    clearInterval(state.finalPingId);
    state.finalPingId = null;
  }
}

function stopTimer() {
  stopFinalPings();
  if (state.timerId !== null) {
    clearInterval(state.timerId);
    state.timerId = null;
  }
}

function ensureAudioContext() {
  if (!state.soundEnabled) return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!state.audioCtx) {
    try {
      state.audioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (state.audioCtx.state === "suspended") {
    state.audioCtx.resume().catch(() => {});
  }
  return state.audioCtx;
}

function playPing(freq = 660, duration = 0.16, volume = 0.12) {
  if (!state.soundEnabled) return;
  const ctx = ensureAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio errors cleanly
  }
}

function handleTimerReminder(secsRemaining, limitSec) {
  if (!limitSec || limitSec <= 15) return;
  const sess = state.session;
  if (!sess) return;

  // One gentle ping at 15 seconds remaining
  if (secsRemaining === 15 && !sess.pinged15) {
    sess.pinged15 = true;
    playPing(660, 0.22, 0.14);
    return;
  }

  // Countdown tick at 5, 4, 3 seconds remaining
  if (secsRemaining <= 5 && secsRemaining >= 3 && !sess.pingedSecs.has(secsRemaining)) {
    sess.pingedSecs.add(secsRemaining);
    playPing(784, 0.12, 0.14);
    return;
  }

  // Constant rapid pinging during the final 2 seconds (2s .. 0s)
  if (secsRemaining <= 2 && secsRemaining > 0 && state.finalPingId === null) {
    playPing(988, 0.09, 0.15);
    state.finalPingId = setInterval(() => {
      if (!state.session || state.session.timeRemainingSec <= 0) {
        stopFinalPings();
        return;
      }
      playPing(988, 0.09, 0.15);
    }, 260);
  }
}

function recordCurrentQuestionTime() {
  const sess = state.session;
  if (!sess) return;
  const now = Date.now();
  const elapsedSec = Math.max(0, (now - state.questionStartedAt) / 1000);
  const q = sess.questions[sess.currentIdx];
  if (q) {
    sess.times[q.id] = (sess.times[q.id] || 0) + elapsedSec;
  }
  state.questionStartedAt = now;
}

function updateHeader() {
  const activeExam = state.route === "exam" && state.session;
  navPractice.classList.toggle("is-active", state.route === "practice" || state.route === "exam" || state.route === "results");
  navHistory.classList.toggle("is-active", state.route === "history");
  if (navReleases) {
    navReleases.classList.toggle("is-active", state.route === "releases");
  }
  if (activeExam) {
    const sess = state.session;
    const text = sess.timeLimitSec > 0
      ? formatClock(sess.timeRemainingSec)
      : `${sess.currentIdx + 1}/${sess.questions.length}`;
    sessionPill.textContent = text;
    const urgency = timerUrgencyClass(sess.timeRemainingSec, sess.timeLimitSec);
    sessionPill.className = urgency ? `session-pill ${urgency}` : "session-pill";
    sessionPill.hidden = false;
  } else {
    sessionPill.hidden = true;
  }
}

function computePlannedCount() {
  const cat = state.catalog;
  if (!cat) return 0;
  const effectiveCategory = state.mode === "full" ? "all" : state.selectedCategory;
  const availableTotal = effectiveCategory === "all"
    ? (cat.source === "local" ? cat.totalVerified : Math.min(cat.packSize, cat.totalVerified))
    : (cat.categories[effectiveCategory] || 0);
  const modeCfg = MODES[state.mode];
  return Math.max(1, Math.min(modeCfg.defaultLimit, availableTotal));
}

function computePlannedSeconds(count) {
  const modeCfg = MODES[state.mode];
  if (modeCfg.secondsPerQuestion <= 0) return 0;
  if (state.mode === "full" && count === 50) return 720;
  return Math.round(count * modeCfg.secondsPerQuestion);
}

const FIXED_OPTION_SETS = new Set([
  "true|false",
  "false|true",
  "yes|no",
  "no|yes",
  "identical|different",
  "different|identical",
  "true|false|not certain",
  "similar|contradictory|neither",
  "similar meanings|opposite meanings|neither similar nor opposite meanings",
]);

function shuffleQuestionOptions(q) {
  const sig = q.o.map((x) => String(x).trim().toLowerCase()).join("|");
  if (q.o.length < 3 || FIXED_OPTION_SETS.has(sig)) {
    return { ...q, o: [...q.o] };
  }
  const indexed = q.o.map((text, idx) => ({ text, isCorrect: idx === q.a }));
  const shuffled = shuffleArray(indexed);
  return {
    ...q,
    o: shuffled.map((x) => x.text),
    a: shuffled.findIndex((x) => x.isCorrect),
  };
}

function drawStratifiedRandomQuestions(pool, targetCount, categoryWeights, seenIds, lastIds = new Set()) {
  const byCat = new Map();
  for (const q of pool) {
    if (!byCat.has(q.c)) byCat.set(q.c, []);
    byCat.get(q.c).push(q);
  }
  const cats = [...byCat.keys()].sort();
  if (cats.length === 0) return [];

  // Prioritize: (1) unseen in current full-bank cycle, (2) seen earlier but NOT last test, (3) last test
  for (const c of cats) {
    const bucket = byCat.get(c);
    const fresh = shuffleArray(bucket.filter((q) => !seenIds.has(q.id) && !lastIds.has(q.id)));
    const older = shuffleArray(bucket.filter((q) => seenIds.has(q.id) && !lastIds.has(q.id)));
    const prev = shuffleArray(bucket.filter((q) => lastIds.has(q.id)));
    byCat.set(c, [...fresh, ...older, ...prev]);
  }

  const desiredTotal = Math.min(targetCount, pool.length);
  const weightSum = cats.reduce((acc, c) => acc + (categoryWeights?.[c] || byCat.get(c).length), 0);

  // Largest-remainder apportionment with >= 1 floor per available category
  const quotas = {};
  const remainders = [];
  let assigned = 0;

  for (const c of cats) {
    const avail = byCat.get(c).length;
    const w = categoryWeights?.[c] || avail;
    const exact = (w / weightSum) * desiredTotal;
    let base = Math.min(avail, Math.floor(exact));
    if (desiredTotal >= cats.length && base === 0 && avail > 0) base = 1;
    quotas[c] = base;
    assigned += base;
    remainders.push({ c, rem: exact - Math.floor(exact) });
  }

  // Trim if floor pushed slightly over desiredTotal
  if (assigned > desiredTotal) {
    const sortedDesc = [...cats].sort((a, b) => quotas[b] - quotas[a]);
    let idx = 0;
    while (assigned > desiredTotal) {
      const c = sortedDesc[idx % sortedDesc.length];
      if (quotas[c] > 1) {
        quotas[c] -= 1;
        assigned -= 1;
      }
      idx += 1;
      if (idx > cats.length * 4) break;
    }
  }

  // Distribute remaining slots by largest remainder where bucket still has room
  remainders.sort((a, b) => b.rem - a.rem);
  while (assigned < desiredTotal) {
    let progressed = false;
    for (const entry of remainders) {
      if (assigned >= desiredTotal) break;
      const avail = byCat.get(entry.c).length;
      if (quotas[entry.c] < avail) {
        quotas[entry.c] += 1;
        assigned += 1;
        progressed = true;
      }
    }
    if (!progressed) break;
  }

  const picked = [];
  for (const c of cats) {
    picked.push(...byCat.get(c).slice(0, quotas[c]));
  }
  return picked.map(shuffleQuestionOptions);
}

async function initCatalog() {
  state.catalogLoading = true;
  state.catalogError = null;
  render();
  try {
    state.catalog = await loadCatalog();
    state.catalogLoading = false;
  } catch (err) {
    state.catalogError = err?.message || "Unable to load practice sets right now.";
    state.catalogLoading = false;
  }
  render();
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function startCustomQuestions(questions, modeId, label) {
  const modeCfg = MODES[modeId] || MODES.drill;
  const count = questions.length;
  const timeLimitSec = modeCfg.secondsPerQuestion > 0
    ? (modeId === "full" && count === 50 ? 720 : Math.round(count * modeCfg.secondsPerQuestion))
    : 0;
  stopTimer();
  ensureAudioContext();
  state.session = {
    mode: modeId,
    label,
    instantFeedback: modeCfg.instantFeedback,
    questions,
    currentIdx: 0,
    answers: {},
    flagged: new Set(),
    times: {},
    pinged15: false,
    pingedSecs: new Set(),
    timeLimitSec,
    timeRemainingSec: timeLimitSec,
    startedAt: Date.now(),
  };
  state.showFinishConfirm = false;
  state.showNavigator = false;
  state.questionStartedAt = Date.now();
  state.route = "exam";
  if (timeLimitSec > 0) {
    state.timerId = setInterval(() => {
      if (!state.session) {
        stopTimer();
        return;
      }
      state.session.timeRemainingSec = Math.max(0, state.session.timeRemainingSec - 1);
      handleTimerReminder(state.session.timeRemainingSec, state.session.timeLimitSec);
      const pill = document.getElementById("exam-timer-text");
      const wrap = document.getElementById("exam-timer");
      const formatted = formatClock(state.session.timeRemainingSec);
      const urgency = timerUrgencyClass(state.session.timeRemainingSec, state.session.timeLimitSec);
      if (pill) pill.textContent = formatted;
      if (wrap) wrap.className = urgency ? `timer-pill ${urgency}` : "timer-pill";
      sessionPill.textContent = formatted;
      sessionPill.className = urgency ? `session-pill ${urgency}` : "session-pill";
      if (state.session.timeRemainingSec <= 0) {
        finishExam();
      }
    }, 1000);
  }
  render();
  window.scrollTo({ top: 0, behavior: "auto" });
}

async function startSession() {
  if (!state.catalog || state.starting) return;
  state.starting = true;
  state.startError = null;
  render();

  try {
    const limit = MODES[state.mode].defaultLimit;
    const effectiveCategory = state.mode === "full" ? "all" : state.selectedCategory;
    const pool = await loadRandomPool(state.catalog, limit, effectiveCategory, state.seenQuestionIds);

    if (pool.length === 0) {
      throw new Error("No questions matched that selection. Try choosing all categories.");
    }

    let chosen;
    if (effectiveCategory === "all") {
      chosen = drawStratifiedRandomQuestions(pool, limit, state.catalog.categories, state.seenQuestionIds, state.lastQuestionIds);
    } else {
      const fresh = shuffleArray(pool.filter((q) => !state.seenQuestionIds.has(q.id) && !state.lastQuestionIds.has(q.id)));
      const older = shuffleArray(pool.filter((q) => state.seenQuestionIds.has(q.id) && !state.lastQuestionIds.has(q.id)));
      const prev = shuffleArray(pool.filter((q) => state.lastQuestionIds.has(q.id)));
      chosen = [...fresh, ...older, ...prev].slice(0, limit).map(shuffleQuestionOptions);
    }

    // Full Test Practice ramps difficulty from L1 to L5; shorter drills stay fully shuffled
    if (state.mode === "full") {
      chosen = shuffleArray(chosen).sort((a, b) => (a.d || 3) - (b.d || 3));
    } else {
      chosen = shuffleArray(chosen);
    }

    const chosenIds = new Set(chosen.map((q) => q.id));
    state.lastQuestionIds = chosenIds;
    saveLastQuestionIds(chosenIds);

    // Track full-bank seen cycle across sessions; wrap cleanly when nearly exhausted (<=6% left)
    // so every exam stays at 45-50 fresh questions without excessive Firestore reads.
    const totalAvailable = state.catalog.totalVerified || pool.length;
    if (state.seenQuestionIds.size + chosenIds.size >= Math.floor(totalAvailable * 0.94)) {
      state.seenQuestionIds = new Set(chosenIds);
    } else {
      for (const id of chosenIds) state.seenQuestionIds.add(id);
    }
    saveSeenQuestionIds(state.seenQuestionIds);

    const label = effectiveCategory === "all"
      ? MODES[state.mode].label
      : `${MODES[state.mode].label}: ${catLabel(effectiveCategory)}`;

    state.starting = false;
    await startCustomQuestions(chosen, state.mode, label);
  } catch (err) {
    state.starting = false;
    state.startError = err?.message || "Could not start the test. Please try again.";
    render();
  }
}

function finishExam() {
  const sess = state.session;
  if (!sess) return;
  recordCurrentQuestionTime();
  stopTimer();

  const total = sess.questions.length;
  let correct = 0;
  let answered = 0;
  const byCat = {};
  const missedQuestions = [];

  for (const q of sess.questions) {
    if (!byCat[q.c]) {
      byCat[q.c] = { total: 0, correct: 0, timeSec: 0 };
    }
    byCat[q.c].total += 1;
    byCat[q.c].timeSec += sess.times[q.id] || 0;

    const choice = sess.answers[q.id];
    if (typeof choice === "number") {
      answered += 1;
      if (choice === q.a) {
        correct += 1;
        byCat[q.c].correct += 1;
      } else {
        missedQuestions.push(q);
      }
    } else {
      missedQuestions.push(q);
    }
  }

  const elapsedSec = sess.timeLimitSec > 0
    ? Math.max(1, sess.timeLimitSec - sess.timeRemainingSec)
    : Math.max(1, Math.round((Date.now() - sess.startedAt) / 1000));
  const scaledScore = Math.round((correct / total) * 50);

  const result = {
    id: `${Date.now()}`,
    completedAt: new Date().toISOString(),
    label: sess.label,
    mode: sess.mode,
    total,
    answered,
    correct,
    scaledScore,
    elapsedSec,
    avgPaceSec: elapsedSec / total,
    byCat,
    missedQuestions,
    reviewItems: sess.questions.map((q) => ({
      ...q,
      userAnswer: typeof sess.answers[q.id] === "number" ? sess.answers[q.id] : null,
      flagged: sess.flagged.has(q.id),
      isCorrect: sess.answers[q.id] === q.a,
    })),
  };

  const history = readHistory();
  history.unshift({
    id: result.id,
    completedAt: result.completedAt,
    label: result.label,
    correct: result.correct,
    total: result.total,
    scaledScore: result.scaledScore,
    elapsedSec: result.elapsedSec,
  });
  saveHistory(history);

  state.session = null;
  state.showFinishConfirm = false;
  state.lastResult = result;
  state.reviewFilter = "all";
  state.route = "results";
  render();
  window.scrollTo({ top: 0, behavior: "auto" });
}

function selectOption(optIndex) {
  const sess = state.session;
  if (!sess) return;
  const q = sess.questions[sess.currentIdx];
  if (!q || optIndex < 0 || optIndex >= q.o.length) return;
  if (sess.instantFeedback && typeof sess.answers[q.id] === "number") return;
  sess.answers[q.id] = optIndex;
  render();
}

function goToQuestion(idx) {
  const sess = state.session;
  if (!sess || idx < 0 || idx >= sess.questions.length) return;
  recordCurrentQuestionTime();
  sess.currentIdx = idx;
  state.showFinishConfirm = false;
  render();
}

function toggleFlag() {
  const sess = state.session;
  if (!sess) return;
  const q = sess.questions[sess.currentIdx];
  if (!q) return;
  if (sess.flagged.has(q.id)) sess.flagged.delete(q.id);
  else sess.flagged.add(q.id);
  render();
}

function requestFinish() {
  const sess = state.session;
  if (!sess) return;
  const unanswered = sess.questions.filter((q) => typeof sess.answers[q.id] !== "number").length;
  if (unanswered > 0 && !state.showFinishConfirm) {
    state.showFinishConfirm = true;
    render();
    return;
  }
  finishExam();
}

function renderLoading() {
  return el(
    "div",
    { className: "tray", "aria-busy": "true", "aria-label": "Loading practice sets" },
    el("div", { className: "skeleton skeleton-title" }),
    el("div", { className: "skeleton skeleton-row" }),
    el("div", { className: "skeleton skeleton-row" }),
    el("div", { className: "skeleton skeleton-row" })
  );
}

function renderLauncher() {
  const cat = state.catalog;
  const pillText = cat
    ? `${cat.totalVerified.toLocaleString()} verified questions · Free practice`
    : "Cognitive ability exam prep";

  const head = el(
    "div",
    { className: "view-head" },
    el(
      "div",
      { className: "eyebrow-pill" },
      el("span", { className: "eyebrow-dot" }),
      el("span", { textContent: pillText })
    ),
    el("h1", { textContent: "Wonderlic practice test" }),
    el("p", { textContent: "Build speed and accuracy across verbal, math, logic, clerical, and spatial reasoning with realistic timed exams." })
  );

  if (state.catalogLoading) {
    return el("div", {}, head, renderLoading());
  }

  if (state.catalogError) {
    return el(
      "div",
      {},
      head,
      el(
        "div",
        { className: "banner", role: "alert" },
        el("span", {}, el("strong", { textContent: "Could not load questions. " }), state.catalogError),
        el("button", { type: "button", className: "btn", onClick: initCatalog }, "Retry")
      )
    );
  }

  const modeCards = Object.values(MODES).map((m) =>
    el(
      "button",
      {
        type: "button",
        role: "radio",
        "aria-checked": String(state.mode === m.id),
        className: "mode-key",
        onClick: () => {
          state.mode = m.id;
          state.startError = null;
          render();
        },
      },
      el(
        "div",
        { className: "mode-top" },
        el("span", { className: "mode-icon-box" }, svgIcon(m.icon)),
        el("span", { className: "mode-badge", textContent: m.badge })
      ),
      el("span", { className: "mode-title", textContent: m.label }),
      el("span", { className: "mode-meta", textContent: m.meta })
    )
  );

  const availableCats = Object.keys(cat.categories).sort((a, b) => (cat.categories[b] || 0) - (cat.categories[a] || 0) || a.localeCompare(b));
  const catSelect = el(
    "select",
    {
      id: "category-select",
      className: "field-select",
      value: state.selectedCategory,
      onChange: (e) => {
        state.selectedCategory = e.target.value;
        state.startError = null;
        render();
      },
    },
    el("option", { value: "all", selected: state.selectedCategory === "all", textContent: `All categories (${cat.totalVerified.toLocaleString()} total)` }),
    ...availableCats.map((c) =>
      el("option", {
        value: c,
        selected: state.selectedCategory === c,
        textContent: `${catLabel(c)} (${(cat.categories[c] || 0).toLocaleString()})`,
      })
    )
  );

  const isFullExam = state.mode === "full";
  const selectionNote = el(
    "div",
    { className: "selection-note" },
    el("span", { className: "config-label", textContent: isFullExam ? "Full exam format" : "Selection" }),
    el("p", {
      className: "selection-copy",
      textContent: isFullExam
        ? "All 50 questions across every category with a 12-minute countdown, rotating 50 fresh questions on each new test."
        : state.selectedCategory === "all"
        ? "Pulls fresh random questions from every category on each new test."
        : `Pulls fresh random ${catLabel(state.selectedCategory).toLowerCase()} questions on each new test.`,
    })
  );

  const plannedCount = computePlannedCount();
  const plannedSecs = computePlannedSeconds(plannedCount);
  const summaryEl = el(
    "div",
    { className: "launcher-summary" },
    el("strong", { textContent: String(plannedCount) }),
    plannedCount === 1 ? " question, " : " questions, ",
    el("strong", { textContent: plannedSecs > 0 ? formatClock(plannedSecs) : "Untimed" })
  );

  const tray = el(
    "section",
    { className: "tray", "aria-label": "Test setup" },
    state.startError
      ? el(
          "div",
          { className: "banner", role: "alert" },
          el("span", {}, el("strong", { textContent: "Unable to start. " }), state.startError)
        )
      : null,
    el(
      "div",
      { className: "config-group" },
      el("span", { className: "config-label", id: "mode-label", textContent: "Choose a mode" }),
      el("div", { className: "mode-grid", role: "radiogroup", "aria-labelledby": "mode-label" }, ...modeCards)
    ),
    isFullExam
      ? el("div", { className: "config-row is-single" }, selectionNote)
      : el(
          "div",
          { className: "config-row" },
          el(
            "div",
            {},
            el("label", { className: "config-label", for: "category-select", textContent: "Category" }),
            catSelect
          ),
          selectionNote
        ),
    el(
      "div",
      { className: "launcher-footer" },
      summaryEl,
      el(
        "button",
        {
          type: "button",
          className: "btn btn-primary",
          disabled: state.starting,
          onClick: startSession,
        },
        state.starting ? "Loading questions…" : isFullExam ? "Start 50-question exam" : "Start test"
      )
    )
  );

  const maxCatCount = Math.max(1, ...availableCats.map((c) => cat.categories[c] || 0));
  const totalsSection = el(
    "section",
    { className: "category-totals", "aria-label": "Questions by category" },
    el(
      "div",
      { className: "category-totals-head" },
      el("h2", { className: "section-heading", textContent: "Question bank breakdown" }),
      el("span", { className: "totals-sum", textContent: `${cat.totalVerified.toLocaleString()} total` })
    ),
    el(
      "dl",
      { className: "cat-count-grid" },
      ...availableCats.map((c) => {
        const countVal = cat.categories[c] || 0;
        const pct = Math.max(6, Math.round((countVal / maxCatCount) * 100));
        return el(
          "div",
          { className: "cat-count-item" },
          el(
            "div",
            { className: "cat-count-top" },
            el("dt", { textContent: catLabel(c) }),
            el("dd", { textContent: countVal.toLocaleString() })
          ),
          el("div", { className: "cat-bar-track" }, el("div", { className: "cat-bar-fill", style: `width: ${pct}%` }))
        );
      })
    )
  );

  const rules = el(
    "dl",
    { className: "rules-strip" },
    el("div", {}, el("dt", { textContent: "No calculator" }), el("dd", { textContent: "Use scratch paper and mental math to match real exam pace." })),
    el("div", {}, el("dt", { textContent: "No guessing penalty" }), el("dd", { textContent: "Only correct answers count, so answer every question before time runs out." })),
    el("div", {}, el("dt", { textContent: "Keyboard ready" }), el("dd", { textContent: "Press 1 to 4 (or A to D) to pick, Enter to advance, and F to flag." }))
  );

  return el("div", {}, head, tray, totalsSection, rules);
}

function renderExam() {
  const sess = state.session;
  if (!sess) return renderLauncher();

  const q = sess.questions[sess.currentIdx];
  const total = sess.questions.length;
  const userChoice = sess.answers[q.id];
  const hasAnswered = typeof userChoice === "number";
  const isFlagged = sess.flagged.has(q.id);
  const answeredCount = sess.questions.filter((item) => typeof sess.answers[item.id] === "number").length;
  const ratio = (sess.currentIdx + 1) / total;
  const urgency = timerUrgencyClass(sess.timeRemainingSec, sess.timeLimitSec);
  const diffLevel = Math.min(5, Math.max(1, q.d || 3));

  const diffMeter = el(
    "span",
    { className: "diff-meter", title: `Difficulty ${diffLevel} of 5`, "aria-label": `Difficulty ${diffLevel} of 5` },
    ...[1, 2, 3, 4, 5].map((lvl) =>
      el("span", { className: `diff-pip ${lvl <= diffLevel ? "is-on" : ""}` })
    )
  );

  const examBar = el(
    "div",
    { className: "exam-bar" },
    el(
      "div",
      { className: "exam-meta" },
      el("span", {
        className: "q-counter-pill",
        textContent: `Q ${String(sess.currentIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`,
      }),
      el(
        "span",
        { className: "cat-tag" },
        el("span", { className: "cat-dot", "data-cat": q.c || "general" }),
        el("span", { textContent: catLabel(q.c) })
      ),
      diffMeter
    ),
    el(
      "div",
      { className: "exam-meta" },
      sess.timeLimitSec > 0
        ? el(
            "span",
            {
              id: "exam-timer",
              className: urgency ? `timer-pill ${urgency}` : "timer-pill",
              "aria-live": "off",
            },
            svgIcon("clock", "ui-icon-sm"),
            el("span", { id: "exam-timer-text", textContent: formatClock(sess.timeRemainingSec) })
          )
        : el("span", { className: "cat-tag", textContent: "Untimed" }),
      sess.timeLimitSec > 0
        ? el(
            "button",
            {
              type: "button",
              className: "btn btn-ghost",
              title: state.soundEnabled ? "Mute timer reminder" : "Unmute timer reminder",
              "aria-label": state.soundEnabled ? "Mute timer reminder" : "Unmute timer reminder",
              "aria-pressed": String(!state.soundEnabled),
              onClick: () => {
                state.soundEnabled = !state.soundEnabled;
                if (!state.soundEnabled) stopFinalPings();
                else ensureAudioContext();
                render();
              },
            },
            svgIcon(state.soundEnabled ? "volume" : "volumeOff", "ui-icon-sm")
          )
        : null,
      el(
        "button",
        {
          type: "button",
          className: `btn ${isFlagged ? "is-flagged" : ""}`,
          "aria-pressed": String(isFlagged),
          onClick: toggleFlag,
        },
        svgIcon("flag", "ui-icon-sm"),
        isFlagged ? "Flagged" : "Flag"
      )
    )
  );

  const progress = el(
    "div",
    { className: "progress-row" },
    el(
      "div",
      {
        className: "progress-track",
        role: "progressbar",
        "aria-valuemin": "1",
        "aria-valuemax": String(total),
        "aria-valuenow": String(sess.currentIdx + 1),
        "aria-label": "Question progress",
      },
      el("div", { className: "progress-fill", style: `transform: scaleX(${ratio.toFixed(4)})` })
    ),
    el("span", {
      className: "progress-meta",
      textContent: `${answeredCount} of ${total} answered`,
    })
  );

  const isClericalBlock = q.c === "clerical" && q.q.includes("\n");
  const promptEl = el("div", {
    className: `question-prompt ${isClericalBlock ? "is-clerical" : ""}`,
    textContent: q.q,
  });

  const maxOptLen = Math.max(...q.o.map((x) => String(x).length));
  const useTwoCol = q.o.length === 4 && maxOptLen <= 28 && !isClericalBlock;
  const optionsList = el(
    "div",
    {
      className: `options-list ${useTwoCol ? "is-two-col" : ""}`,
      role: "group",
      "aria-label": "Answer choices",
    },
    ...q.o.map((optText, idx) => {
      const classes = ["option-btn"];
      if (sess.instantFeedback && hasAnswered) {
        if (idx === q.a) classes.push("is-correct");
        else if (idx === userChoice) classes.push("is-wrong");
      } else if (userChoice === idx) {
        classes.push("is-selected");
      }
      return el(
        "button",
        {
          type: "button",
          className: classes.join(" "),
          "aria-pressed": String(userChoice === idx),
          disabled: sess.instantFeedback && hasAnswered,
          onClick: () => selectOption(idx),
        },
        el("span", { className: "option-key", textContent: OPTION_LETTERS[idx] || String(idx + 1) }),
        el("span", { className: "option-text", textContent: optText })
      );
    })
  );

  const feedbackBox = sess.instantFeedback && hasAnswered
    ? el(
        "div",
        { className: "explanation-box", role: "status" },
        svgIcon("info", "ui-icon-sm"),
        el(
          "div",
          {},
          el("strong", { textContent: userChoice === q.a ? "Correct. " : `Incorrect. Correct answer: ${OPTION_LETTERS[q.a] || q.a + 1}. ` }),
          q.e || ""
        )
      )
    : null;

  const unansweredCount = sess.questions.filter((item) => typeof sess.answers[item.id] !== "number").length;
  const finishBanner = state.showFinishConfirm
    ? el(
        "div",
        { className: "banner", role: "region", "aria-label": "Confirm finish" },
        el("span", {}, el("strong", { textContent: `${unansweredCount} unanswered. ` }), "Submit your answers now or keep working?"),
        el(
          "div",
          { className: "banner-actions" },
          el("button", { type: "button", className: "btn", onClick: () => { state.showFinishConfirm = false; render(); } }, "Keep working"),
          el("button", { type: "button", className: "btn btn-primary", onClick: finishExam }, "Submit test")
        )
      )
    : null;

  const isLast = sess.currentIdx === total - 1;
  const controls = el(
    "div",
    { className: "exam-controls" },
    el(
      "div",
      { className: "exam-nav-group" },
      el(
        "button",
        {
          type: "button",
          className: "btn",
          disabled: sess.currentIdx === 0,
          onClick: () => goToQuestion(sess.currentIdx - 1),
        },
        svgIcon("arrowLeft", "ui-icon-sm"),
        "Previous"
      ),
      el(
        "button",
        {
          type: "button",
          className: "btn btn-ghost",
          "aria-expanded": String(state.showNavigator),
          onClick: () => { state.showNavigator = !state.showNavigator; render(); },
        },
        svgIcon("grid", "ui-icon-sm"),
        state.showNavigator ? "Hide map" : "Question map"
      )
    ),
    el(
      "div",
      { className: "exam-nav-group" },
      isLast
        ? el("button", { type: "button", className: "btn btn-primary", onClick: requestFinish }, svgIcon("check", "ui-icon-sm"), "Finish exam")
        : el("button", { type: "button", className: "btn btn-primary", onClick: () => goToQuestion(sess.currentIdx + 1) }, "Next", svgIcon("arrowRight", "ui-icon-sm")),
      !isLast
        ? el("button", { type: "button", className: "btn", onClick: requestFinish }, "Finish")
        : null
    )
  );

  const navigator = state.showNavigator
    ? el(
        "div",
        { className: "nav-drawer", "aria-label": "Jump to question" },
        el(
          "div",
          { className: "map-legend" },
          el("span", { className: "legend-item" }, el("span", { className: "legend-swatch is-current" }), "Current"),
          el("span", { className: "legend-item" }, el("span", { className: "legend-swatch is-answered" }), "Answered"),
          el("span", { className: "legend-item" }, el("span", { className: "legend-swatch is-flagged" }), "Flagged"),
          el("span", { className: "legend-item" }, el("span", { className: "legend-swatch" }), "Unanswered")
        ),
        el(
          "div",
          { className: "qgrid" },
          ...sess.questions.map((item, idx) => {
            const cls = ["qtile"];
            if (typeof sess.answers[item.id] === "number") cls.push("is-answered");
            if (sess.flagged.has(item.id)) cls.push("is-flagged");
            if (idx === sess.currentIdx) cls.push("is-current");
            return el(
              "button",
              {
                type: "button",
                className: cls.join(" "),
                "aria-label": `Question ${idx + 1}`,
                onClick: () => goToQuestion(idx),
              },
              String(idx + 1)
            );
          })
        )
      )
    : null;

  const hint = el("p", {
    className: "shortcut-hint hide-mobile",
    textContent: "Keyboard: 1–4 or A–D to answer · Arrow keys to move · Enter for next · F to flag",
  });

  return el(
    "section",
    { "aria-label": "Active practice test" },
    el(
      "div",
      { className: "exam-card" },
      examBar,
      progress,
      finishBanner,
      el("div", { className: "question-sheet" }, promptEl, optionsList, feedbackBox),
      controls,
      navigator
    ),
    hint
  );
}

function renderResults() {
  const res = state.lastResult;
  if (!res) return renderLauncher();

  const head = el(
    "div",
    { className: "view-head" },
    el("h1", { textContent: "Test results" }),
    el("p", { textContent: `${res.label}: ${res.correct} of ${res.total} answered correctly.` })
  );

  const scoreStrip = el(
    "div",
    { className: "score-strip" },
    el("div", {}, el("span", { className: "score-stat-label", textContent: "Raw score" }), el("span", { className: "score-stat-value", textContent: `${res.correct}/${res.total}` })),
    el("div", {}, el("span", { className: "score-stat-label", textContent: "Projected /50" }), el("span", { className: "score-stat-value", textContent: `${res.scaledScore}` })),
    el("div", {}, el("span", { className: "score-stat-label", textContent: "Time used" }), el("span", { className: "score-stat-value", textContent: formatClock(res.elapsedSec) })),
    el("div", {}, el("span", { className: "score-stat-label", textContent: "Avg pace" }), el("span", { className: "score-stat-value", textContent: formatPace(res.avgPaceSec) }))
  );

  const actions = el(
    "div",
    { className: "results-actions" },
    el("button", {
      type: "button",
      className: "btn btn-primary",
      onClick: () => {
        state.route = "practice";
        render();
      },
    }, "Take another test"),
    res.missedQuestions.length > 0
      ? el("button", {
          type: "button",
          className: "btn",
          onClick: () => startCustomQuestions(res.missedQuestions, "drill", "Retry missed"),
        }, `Retry missed (${res.missedQuestions.length})`)
      : null
  );

  const catRows = Object.entries(res.byCat)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([c, stats]) =>
      el(
        "tr",
        {},
        el("td", { textContent: catLabel(c) }),
        el("td", { className: "num", textContent: `${stats.correct}/${stats.total}` }),
        el("td", { className: "num", textContent: `${Math.round((stats.correct / stats.total) * 100)}%` }),
        el("td", { className: "num", textContent: formatPace(stats.timeSec / stats.total) })
      )
    );

  const catTable = el(
    "table",
    { className: "data-table" },
    el(
      "thead",
      {},
      el(
        "tr",
        {},
        el("th", { scope: "col", textContent: "Category" }),
        el("th", { scope: "col", className: "num", textContent: "Score" }),
        el("th", { scope: "col", className: "num", textContent: "Accuracy" }),
        el("th", { scope: "col", className: "num", textContent: "Avg pace" })
      )
    ),
    el("tbody", {}, ...catRows)
  );

  const filters = [
    ["all", `All (${res.reviewItems.length})`],
    ["incorrect", `Incorrect (${res.reviewItems.filter((i) => i.userAnswer !== null && !i.isCorrect).length})`],
    ["unanswered", `Unanswered (${res.reviewItems.filter((i) => i.userAnswer === null).length})`],
    ["flagged", `Flagged (${res.reviewItems.filter((i) => i.flagged).length})`],
  ];

  const filterBar = el(
    "div",
    { className: "filter-tabs", role: "group", "aria-label": "Filter review" },
    ...filters.map(([id, label]) =>
      el("button", {
        type: "button",
        className: "filter-tab",
        "aria-pressed": String(state.reviewFilter === id),
        onClick: () => {
          state.reviewFilter = id;
          render();
        },
      }, label)
    )
  );

  const filteredItems = res.reviewItems.filter((item) => {
    if (state.reviewFilter === "incorrect") return item.userAnswer !== null && !item.isCorrect;
    if (state.reviewFilter === "unanswered") return item.userAnswer === null;
    if (state.reviewFilter === "flagged") return item.flagged;
    return true;
  });

  const reviewList = filteredItems.length === 0
    ? el("p", { style: "color: var(--color-muted);", textContent: "No questions match this filter." })
    : el(
        "div",
        { className: "review-list" },
        ...filteredItems.map((item) => {
          const origIdx = res.reviewItems.indexOf(item) + 1;
          const statusText = item.userAnswer === null
            ? "Unanswered"
            : item.isCorrect
            ? "Correct"
            : "Incorrect";
          const yourAns = item.userAnswer === null
            ? "None"
            : `${OPTION_LETTERS[item.userAnswer] || item.userAnswer + 1}. ${item.o[item.userAnswer]}`;
          const rightAns = `${OPTION_LETTERS[item.a] || item.a + 1}. ${item.o[item.a]}`;
          return el(
            "article",
            { className: "review-item" },
            el(
              "div",
              { className: "review-top" },
              el("span", {}, `Question ${origIdx} (${catLabel(item.c)})`),
              el("span", { className: `review-status ${item.isCorrect ? "is-right" : ""}`, textContent: statusText })
            ),
            el("div", { className: "review-q", textContent: item.q }),
            el(
              "div",
              { className: "review-answers" },
              el("span", {}, "Your answer: ", el("strong", { textContent: yourAns })),
              el("span", {}, "Correct: ", el("strong", { textContent: rightAns }))
            ),
            item.e ? el("p", { className: "review-exp", textContent: item.e }) : null
          );
        })
      );

  return el(
    "div",
    {},
    head,
    scoreStrip,
    actions,
    el("h2", { className: "section-heading", textContent: "Category breakdown" }),
    catTable,
    el("h2", { className: "section-heading", textContent: "Answer review" }),
    filterBar,
    reviewList
  );
}

function renderHistory() {
  const history = readHistory();
  const head = el(
    "div",
    { className: "history-head-row" },
    el(
      "div",
      {},
      el("h1", { textContent: "Recent attempts" }),
      el("p", { style: "color: var(--color-muted);", textContent: "Saved privately on this device." })
    ),
    history.length > 0 && !state.confirmClearHistory
      ? el("button", {
          type: "button",
          className: "btn",
          onClick: () => {
            state.confirmClearHistory = true;
            render();
          },
        }, "Clear history")
      : null
  );

  const confirmBanner = state.confirmClearHistory
    ? el(
        "div",
        { className: "banner", role: "region", "aria-label": "Confirm clear history" },
        el("span", {}, el("strong", { textContent: "Remove all saved attempts? " }), "This cannot be undone."),
        el(
          "div",
          { className: "banner-actions" },
          el("button", { type: "button", className: "btn", onClick: () => { state.confirmClearHistory = false; render(); } }, "Cancel"),
          el("button", {
            type: "button",
            className: "btn btn-primary",
            onClick: () => {
              saveHistory([]);
              state.confirmClearHistory = false;
              render();
            },
          }, "Clear all")
        )
      )
    : null;

  if (history.length === 0) {
    return el(
      "div",
      {},
      head,
      el(
        "div",
        { className: "empty-state" },
        el("h2", { textContent: "No attempts yet" }),
        el("p", { textContent: "Finish a practice session to see your score history and pace trends here." }),
        el("button", {
          type: "button",
          className: "btn btn-primary",
          onClick: () => {
            location.hash = "#practice";
          },
        }, "Start a test")
      )
    );
  }

  const rows = history.map((entry) => {
    const dt = new Date(entry.completedAt);
    const dateStr = Number.isNaN(dt.getTime())
      ? "Saved"
      : dt.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    return el(
      "tr",
      {},
      el("td", { textContent: dateStr }),
      el("td", { textContent: entry.label || "Practice test" }),
      el("td", { className: "num", textContent: `${entry.correct}/${entry.total}` }),
      el("td", { className: "num", textContent: `${entry.scaledScore}/50` }),
      el("td", { className: "num hide-mobile", textContent: formatClock(entry.elapsedSec) })
    );
  });

  const table = el(
    "table",
    { className: "data-table" },
    el(
      "thead",
      {},
      el(
        "tr",
        {},
        el("th", { scope: "col", textContent: "Date" }),
        el("th", { scope: "col", textContent: "Mode" }),
        el("th", { scope: "col", className: "num", textContent: "Raw" }),
        el("th", { scope: "col", className: "num", textContent: "Scaled" }),
        el("th", { scope: "col", className: "num hide-mobile", textContent: "Time" })
      )
    ),
    el("tbody", {}, ...rows)
  );

  return el("div", {}, head, confirmBanner, table);
}

function renderReleases() {
  const head = el(
    "div",
    { className: "view-head" },
    el("h1", { textContent: "Release notes" }),
    el("p", { textContent: "Updates and highlights for each public version." })
  );

  const entries = RELEASE_NOTES.map((rel) =>
    el(
      "article",
      { className: "release-entry" },
      el(
        "div",
        { className: "release-header" },
        el("span", { className: "release-tag", textContent: rel.version }),
        el("span", { className: "release-date", textContent: rel.date })
      ),
      el("p", { className: "release-summary", textContent: rel.summary }),
      el(
        "ul",
        { className: "release-list" },
        ...rel.items.map((txt) => el("li", { textContent: txt }))
      )
    )
  );

  const backBtn = el(
    "button",
    {
      type: "button",
      className: "btn btn-primary",
      onClick: () => {
        location.hash = "#practice";
      },
    },
    "Back to practice"
  );

  return el("div", {}, head, ...entries, backBtn);
}

function renderSupportModal() {
  const existing = document.getElementById("support-modal-backdrop");
  if (!state.showSupportModal) {
    if (existing) existing.remove();
    if (navSupport) navSupport.setAttribute("aria-expanded", "false");
    return;
  }
  if (navSupport) navSupport.setAttribute("aria-expanded", "true");

  const closeModal = () => {
    state.showSupportModal = false;
    state.supportCopied = false;
    renderSupportModal();
  };

  const amountChips = (SUPPORT_CONFIG.suggestedAmounts || ["৳50", "৳100", "৳200", "Any amount"]).map((amt) =>
    el(
      "button",
      {
        type: "button",
        className: "support-chip",
        "aria-pressed": String(state.selectedSupportAmount === amt),
        onClick: () => {
          state.selectedSupportAmount = amt;
          renderSupportModal();
        },
      },
      amt
    )
  );

  const qrContent = state.supportQrMissing
    ? el(
        "div",
        { className: "qr-placeholder" },
        svgIcon("qr", "qr-placeholder-icon"),
        el("strong", { textContent: "Bangla QR coming soon" }),
        el("span", { textContent: "Save your QR image as public/bangla-qr.png to display it here." })
      )
    : el("img", {
        src: SUPPORT_CONFIG.qrImageUrl,
        alt: `Bangla QR code for ${SUPPORT_CONFIG.recipientName}`,
        className: "qr-image",
        onError: () => {
          state.supportQrMissing = true;
          renderSupportModal();
        },
      });

  const walletRow = SUPPORT_CONFIG.walletNumber
    ? el(
        "div",
        { className: "wallet-copy-row" },
        el(
          "div",
          { className: "wallet-info" },
          el("span", { className: "wallet-label", textContent: SUPPORT_CONFIG.provider }),
          el("strong", { className: "wallet-number", textContent: SUPPORT_CONFIG.walletNumber })
        ),
        el(
          "button",
          {
            type: "button",
            className: "btn",
            onClick: async () => {
              try {
                await navigator.clipboard.writeText(SUPPORT_CONFIG.walletNumber);
                state.supportCopied = true;
                renderSupportModal();
                setTimeout(() => {
                  state.supportCopied = false;
                  renderSupportModal();
                }, 1800);
              } catch {
                // Ignore clipboard errors cleanly
              }
            },
          },
          svgIcon(state.supportCopied ? "check" : "copy", "ui-icon-sm"),
          state.supportCopied ? "Copied" : "Copy"
        )
      )
    : null;

  const modal = el(
    "div",
    {
      id: "support-modal-backdrop",
      className: "modal-backdrop",
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "support-modal-title",
      onClick: (e) => {
        if (e.target === e.currentTarget) closeModal();
      },
    },
    el(
      "div",
      { className: "modal-card" },
      el(
        "div",
        { className: "modal-head" },
        el(
          "div",
          {},
          el(
            "div",
            { className: "support-eyebrow" },
            svgIcon("heart", "ui-icon-sm"),
            el("span", { textContent: "Support via Bangla QR" })
          ),
          el("h2", { id: "support-modal-title", textContent: "Support this free project" })
        ),
        el(
          "button",
          {
            type: "button",
            className: "modal-close-btn",
            "aria-label": "Close support dialog",
            onClick: closeModal,
          },
          svgIcon("close", "ui-icon")
        )
      ),
      el("p", {
        className: "modal-copy",
        textContent: "If this practice test helped you prepare, any small contribution — starting from any amount — helps keep it free and ad-free.",
      }),
      el(
        "div",
        { className: "support-amounts", role: "group", "aria-label": "Suggested amount" },
        ...amountChips
      ),
      el(
        "div",
        { className: "qr-frame" },
        el("div", { className: "qr-brand-bar" }, el("span", { className: "qr-badge", textContent: "Bangla QR" }), el("span", { className: "qr-recipient", textContent: SUPPORT_CONFIG.recipientName })),
        qrContent,
        el("p", {
          className: "qr-note",
          textContent: state.selectedSupportAmount === "Any amount"
            ? "Scan with your app and enter any amount you wish."
            : `Scan with your app and enter ${state.selectedSupportAmount} (or any amount you wish).`,
        })
      ),
      walletRow,
      el("p", {
        className: "support-apps",
        textContent: "Works with bKash, Nagad, Rocket, Upay, and any Bangla QR-enabled bank app in Bangladesh.",
      })
    )
  );

  if (existing) existing.replaceWith(modal);
  else document.body.append(modal);
}

function render() {
  updateHeader();
  document.title = ROUTE_TITLES[state.route] || ROUTE_TITLES.practice;
  if (seoGuide) seoGuide.hidden = state.route !== "practice";
  let view;
  if (state.route === "history") view = renderHistory();
  else if (state.route === "releases") view = renderReleases();
  else if (state.route === "exam") view = renderExam();
  else if (state.route === "results") view = renderResults();
  else view = renderLauncher();
  root.replaceChildren(view);
  renderSupportModal();
}

if (navSupport) {
  navSupport.addEventListener("click", () => {
    state.showSupportModal = true;
    state.supportQrMissing = false;
    state.supportCopied = false;
    renderSupportModal();
  });
}

function syncRouteFromHash() {
  const h = location.hash.replace(/^#/, "");
  if (h === "history") {
    state.confirmClearHistory = false;
    state.route = "history";
  } else if (h === "releases") {
    state.route = "releases";
  } else {
    state.route = state.session ? "exam" : "practice";
  }
  render();
}

window.addEventListener("hashchange", syncRouteFromHash);

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.showSupportModal) {
    e.preventDefault();
    state.showSupportModal = false;
    renderSupportModal();
    return;
  }
  if (state.route !== "exam" || !state.session) return;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tag = e.target?.tagName;
  if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
  if (state.showFinishConfirm) return;

  const key = e.key.toUpperCase();
  const numIdx = "12345".indexOf(key);
  const letIdx = "ABCDE".indexOf(key);
  if (numIdx >= 0) {
    e.preventDefault();
    selectOption(numIdx);
    return;
  }
  if (letIdx >= 0) {
    e.preventDefault();
    selectOption(letIdx);
    return;
  }
  if (key === "F") {
    e.preventDefault();
    toggleFlag();
    return;
  }
  if (e.key === "ArrowLeft") {
    e.preventDefault();
    goToQuestion(state.session.currentIdx - 1);
    return;
  }
  if (e.key === "ArrowRight" || e.key === "Enter") {
    if (tag === "BUTTON" && e.key === "Enter") return;
    e.preventDefault();
    if (state.session.currentIdx < state.session.questions.length - 1) {
      goToQuestion(state.session.currentIdx + 1);
    } else {
      requestFinish();
    }
  }
});

initCatalog();
syncRouteFromHash();
