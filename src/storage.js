import AsyncStorage from '@react-native-async-storage/async-storage';

const K = {
  TASKS:   'ev:tasks',
  JOURNAL: 'ev:journal',
  MOOD:    'ev:mood',
  STREAK:  'ev:streak',
  COACH:   'ev:coach',
  USERS:   'ev:users',
  GOALS:   'ev:goals',
};

// ── Helpers ───────────────────────────────────────────────────────
async function get(key, fallback = null) {
  try { const v = await AsyncStorage.getItem(key); return v !== null ? JSON.parse(v) : fallback; }
  catch { return fallback; }
}
async function put(key, value) {
  try { await AsyncStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { return false; }
}

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
function yesterdayKey() {
  const d = new Date(); d.setDate(d.getDate()-1);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

// ── Users ─────────────────────────────────────────────────────────
export async function loadUsers() {
  const stored = await get(K.USERS, {});
  if (!stored['demo@elevate.app']) {
    stored['demo@elevate.app'] = { name:'Alex Rivera', email:'demo@elevate.app', password:'demo123' };
  }
  return stored;
}
export async function saveUser(email, data) {
  const users = await loadUsers();
  users[email] = data;
  return put(K.USERS, users);
}

// ── Tasks ─────────────────────────────────────────────────────────
const SEED_TASKS = [
  { id:'t1', text:'Morning meditation — 10 min',      done:false, category:'mindfulness' },
  { id:'t2', text:'Read for 20 minutes',               done:false, category:'learning'   },
  { id:'t3', text:'Evening journal entry',              done:false, category:'reflect'    },
  { id:'t4', text:'30 min walk outside',               done:false, category:'health'     },
  { id:'t5', text:'Drink 8 glasses of water',          done:false, category:'health'     },
  { id:'t6', text:'Write 3 things you\'re grateful for', done:false, category:'mindfulness' },
];
export async function loadTasks()        { const t = await get(K.TASKS); if (t) return t; await put(K.TASKS, SEED_TASKS); return SEED_TASKS; }
export async function saveTasks(tasks)   { return put(K.TASKS, tasks); }

// ── Journal ───────────────────────────────────────────────────────
export async function loadJournal()       { return get(K.JOURNAL, []); }
export async function saveJournalEntry(e) {
  const all = await loadJournal();
  const idx = all.findIndex(x => x.id === e.id);
  if (idx >= 0) all[idx] = e; else all.unshift(e);
  return put(K.JOURNAL, all);
}
export async function deleteJournalEntry(id) {
  const all = await loadJournal();
  return put(K.JOURNAL, all.filter(e => e.id !== id));
}

// ── Mood ──────────────────────────────────────────────────────────
export async function loadMoodLog()       { return get(K.MOOD, {}); }
export async function getTodayMood()      { const log = await loadMoodLog(); return log[todayKey()] || null; }
export async function saveMood(emoji, label, value) {
  const log = await loadMoodLog();
  log[todayKey()] = { emoji, label, value, ts: Date.now() };
  await put(K.MOOD, log);
  return log[todayKey()];
}

// ── Streak ────────────────────────────────────────────────────────
export async function loadStreak()       { return get(K.STREAK, { current:0, best:0, lastDate:null }); }
export async function getStreakStatus()  {
  const s = await loadStreak();
  return { ...s, checkedInToday: s.lastDate === todayKey() };
}
export async function doCheckin() {
  const s   = await loadStreak();
  const today = todayKey();
  const yest  = yesterdayKey();
  if (s.lastDate === today) return { ...s, checkedInToday: true };
  const next = s.lastDate === yest ? s.current + 1 : 1;
  const updated = { current: next, best: Math.max(next, s.best), lastDate: today };
  await put(K.STREAK, updated);
  return { ...updated, checkedInToday: true };
}

// ── Coach ─────────────────────────────────────────────────────────
export async function loadCoachHistory()         { return get(K.COACH, []); }
export async function appendCoachMsg(role, text) {
  const h = await loadCoachHistory();
  h.push({ role, content: text, ts: Date.now() });
  const trimmed = h.slice(-24);
  await put(K.COACH, trimmed);
  return trimmed;
}
export async function clearCoachHistory()        { return put(K.COACH, []); }

// ── Growth Score ──────────────────────────────────────────────────
export async function computeScore() {
  const [tasks, moodLog, streak] = await Promise.all([loadTasks(), loadMoodLog(), loadStreak()]);
  const done   = tasks.filter(t => t.done).length;
  const total  = tasks.length || 1;
  const taskPts   = Math.round((done / total) * 35);
  const streakPts = Math.min((streak.current || 0) * 2, 30);
  const recent = Object.values(moodLog).slice(-7);
  const avgMood = recent.length ? recent.reduce((s,m) => s + m.value, 0) / recent.length : 3;
  const moodPts = Math.round((avgMood / 5) * 20);
  const journal = await loadJournal();
  const journalPts = Math.min(journal.length * 2, 15);
  const score = Math.max(0, Math.min(100, taskPts + streakPts + moodPts + journalPts));
  return { score, breakdown: { tasks: taskPts, streak: streakPts, mood: moodPts, journal: journalPts } };
}

// ── Clear all ─────────────────────────────────────────────────────
export async function clearAllData() {
  await AsyncStorage.multiRemove([K.TASKS, K.JOURNAL, K.MOOD, K.STREAK, K.COACH]);
}
