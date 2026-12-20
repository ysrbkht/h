/* ==========================================================================
   core.js: configuration, Jalali calendar, data model, cloud sync and accounts.
   ========================================================================== */

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBIEgmZwATReQ2L9_1Bm-c0xnN6iWiPEX0",
  authDomain: "data-304c9.firebaseapp.com",
  projectId: "data-304c9",
  appId: "1:359005151326:web:bbb149e0f4b79dcbe554cf"
};
const FB_CDN = "https://www.gstatic.com/firebasejs/10.14.1/";
const THEME_KEY = "hazeri_v5_theme";
const STATUS_LABEL = { p: "حاضر", a: "غایب", e: "رخصت" };
const STATUS_SYM = { p: "✓", a: "✗", e: "—" };
const J_MONTHS = ["حمل", "ثور", "جوزا", "سرطان", "اسد", "سنبله", "میزان", "عقرب", "قوس", "جدی", "دلو", "حوت"];
const J_DAYS = ["شنبه", "یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه"];
const J_WEEK = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

const pad2 = n => String(n).padStart(2, "0");
const fa = v => String(v ?? "").replace(/\d/g, d => "۰۱۲۳۴۵۶۷۸۹"[d]);
const pct = n => (n == null ? "—" : fa(Math.round(n)) + "٪");
const uid = () => "s" + crypto.randomUUID();

/* ---- Jalali calendar (accurate arithmetic, same algorithm as the original app) ---- */
function g2j(gy, gm, gd) {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  const gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + ~~((gy2 + 3) / 4) - ~~((gy2 + 99) / 100) + ~~((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
  let jy = -1595 + 33 * ~~(days / 12053);
  days %= 12053;
  jy += 4 * ~~(days / 1461);
  days %= 1461;
  if (days > 365) { jy += ~~((days - 1) / 365); days = (days - 1) % 365; }
  const jm = days < 186 ? 1 + ~~(days / 31) : 7 + ~~((days - 186) / 30);
  const jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return [jy, jm, jd];
}
function j2g(jy, jm, jd) {
  jy += 1595;
  let days = -355668 + 365 * jy + ~~(jy / 33) * 8 + ~~((jy % 33 + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * ~~(days / 146097);
  days %= 146097;
  if (days > 36524) { gy += 100 * ~~(--days / 36524); days %= 36524; if (days >= 365) days++; }
  gy += 4 * ~~(days / 1461);
  days %= 1461;
  if (days > 365) { gy += ~~((days - 1) / 365); days = (days - 1) % 365; }
  let gd = days + 1;
  const sal = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (gm = 0; gm < 13 && gd > sal[gm]; gm++) gd -= sal[gm];
  return [gy, gm, gd];
}
function jLeap(jy) {
  const a = j2g(jy, 12, 29), b = j2g(jy + 1, 1, 1);
  return Math.round((new Date(b[0], b[1] - 1, b[2]) - new Date(a[0], a[1] - 1, a[2])) / 86400000) === 2;
}
function jMonthLen(jy, jm) { return jm <= 6 ? 31 : jm <= 11 ? 30 : (jLeap(jy) ? 30 : 29); }

const parseISO = iso => iso.split("-").map(Number);
const toISO = (y, m, d) => `${y}-${pad2(m)}-${pad2(d)}`;
const SCHOOL_OFFSET_MINUTES = 270; // Kabul, UTC+04:30; also set in firestore.rules.
const todayISO = () => new Date(Date.now() + SCHOOL_OFFSET_MINUTES * 60000).toISOString().slice(0, 10);
function stepISO(iso, n) {
  const [y, m, d] = parseISO(iso);
  const x = new Date(y, m - 1, d + n);
  return toISO(x.getFullYear(), x.getMonth() + 1, x.getDate());
}
const gDow = iso => { const [y, m, d] = parseISO(iso); return new Date(y, m - 1, d).getDay(); };
const isoToJ = iso => g2j(...parseISO(iso));
const jToISO = (jy, jm, jd) => { const [y, m, d] = j2g(jy, jm, jd); return toISO(y, m, d); };
const monthDayCache = new Map();
function monthDays(jy, jm) {
  const key = jy * 12 + jm;
  if (monthDayCache.has(key)) return monthDayCache.get(key);
  const out = [];
  for (let d = 1; d <= jMonthLen(jy, jm); d++) out.push({ jd: d, iso: jToISO(jy, jm, d) });
  if (monthDayCache.size > 48) monthDayCache.clear();
  monthDayCache.set(key, out);
  return out;
}
function shiftMonth(jy, jm, n) {
  const t = jy * 12 + (jm - 1) + n;
  return { jy: Math.floor(t / 12), jm: (t % 12) + 1 };
}
const fmtDateFa = iso => { const [jy, jm, jd] = isoToJ(iso); return `${J_DAYS[(gDow(iso) + 1) % 7]}، ${fa(jd)} ${J_MONTHS[jm - 1]} ${fa(jy)}`; };
const fmtDateShort = iso => { const [, jm, jd] = isoToJ(iso); return `${fa(jd)} ${J_MONTHS[jm - 1]}`; };

/* ---- Data model (same shape as the original payload, version 4) ---- */
const DEFAULT_INST = { name: "سامانه حاضری", sub: "ثبت حضور شاگردان" };
/* "late" no longer exists: old records marked late count as present, as they always did in the rate */
const cleanAtt = att => {
  const out = {};
  if (!att || typeof att !== "object") return out;
  Object.keys(att).forEach(iso => {
    const day = att[iso];
    if (!day || typeof day !== "object") return;
    const d = {};
    Object.keys(day).forEach(sid => {
      const v = day[sid] === "l" ? "p" : day[sid];
      if (v === "p" || v === "a" || v === "e") d[sid] = v;
    });
    if (Object.keys(d).length) out[iso] = d;
  });
  return out;
};
/* the old placeholder name is replaced by the new neutral default; any name the user chose is kept */
const validLogo = value => typeof value === "string" && value.length <= 180000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value);
const classModes = { online:"آنلاین", onsite:"حضوری" };
const studyDays = days => J_DAYS.filter(day => Array.isArray(days) && days.includes(day));
const scheduleText = c => [...studyDays(c.days), c.time].filter(Boolean).join("، ");
const cleanInst = inst => {
  const src = inst || {}, i = { ...DEFAULT_INST, ...src };
  if (i.name === "مکتب شما") { i.name = DEFAULT_INST.name; if (!src.sub || src.sub === "سامانه حاضری") i.sub = DEFAULT_INST.sub; }
  return { name: String(i.name || DEFAULT_INST.name), sub: String(i.sub ?? ""), logo: validLogo(i.logo) ? i.logo : "" };
};
function emptyData() {
  return { inst: { name: DEFAULT_INST.name, sub: DEFAULT_INST.sub }, settings: {}, classes: [], activeId: null, auditLog: [] };
}
function newClass(name) {
  return { id: uid(), name, teacher: "", time: "", subject: "", students: [], att: {} };
}
function normalizeClass(c) {
  return {
    id: c.id || uid(),
    name: String(c.name || "صنف"),
    teacher: String(c.teacher || ""),
    time: String(c.time || ""),
    days: studyDays(c.days), mode: Object.hasOwn(classModes,c.mode) ? c.mode : "",
    subject: String(c.subject || ""),
    students: (Array.isArray(c.students) ? c.students : []).map(s => ({
      id: s.id || uid(),
      name: String(s.name || ""),
      father: String(s.father || ""),
      ex: String(s.ex || ""),
      reg: String(s.reg || ""),
      note: String(s.note || "")
    })),
    att: cleanAtt(c.att)
  };
}
/* settings that older versions stored (WhatsApp) are dropped on load */
const cleanSettings = o => (({ waCountry, waTemplate, ...rest }) => rest)(o || {});
function normalizeData(o) {
  o = o || {};
  const base = emptyData();
  return {
    inst: cleanInst(o.inst),
    settings: { ...base.settings, ...cleanSettings(o.settings) },
    classes: Array.isArray(o.classes) ? o.classes.map(normalizeClass) : [],
    activeId: o.activeId || null,
    auditLog: Array.isArray(o.auditLog) ? o.auditLog.slice(0, 150) : []
  };
}

const statusOf = (c, iso, sid) => { const v = (c.att[iso] && c.att[iso][sid]) || ""; return v === "l" ? "p" : v; };
function setStatus(c, iso, sid, v) {
  c.att[iso] = c.att[iso] || {};
  if (v) c.att[iso][sid] = v; else delete c.att[iso][sid];
}

function dayStats(c, iso) {
  const r = { total: c.students.length, p: 0, a: 0, e: 0, u: 0, marked: 0, rate: null };
  c.students.forEach(s => {
    const v = statusOf(c, iso, s.id);
    if (v) r[v]++; else r.u++;
  });
  r.marked = r.p + r.a + r.e;
  r.rate = r.marked ? (r.p / r.marked) * 100 : null;
  return r;
}
function sumStats(classes, iso) {
  const t = { total: 0, p: 0, a: 0, e: 0, u: 0, marked: 0, rate: null };
  classes.forEach(c => {
    const d = dayStats(c, iso);
    ["total", "p", "a", "e", "u", "marked"].forEach(k => { t[k] += d[k]; });
  });
  t.rate = t.marked ? (t.p / t.marked) * 100 : null;
  return t;
}
function monthStats(c, jy, jm, sid) {
  const r = { p: 0, a: 0, e: 0, marked: 0, rate: null };
  for (const d of monthDays(jy, jm)) {
    if (d.iso > S.today) break;
    const v = statusOf(c, d.iso, sid);
    if (v) r[v]++;
  }
  r.marked = r.p + r.a + r.e;
  r.rate = r.marked ? (r.p / r.marked) * 100 : null;
  return r;
}
function monthTotals(classes, jy, jm) {
  const t = { p: 0, a: 0, e: 0, marked: 0, rate: null };
  classes.forEach(c => c.students.forEach(s => {
    const m = monthStats(c, jy, jm, s.id);
    ["p", "a", "e", "marked"].forEach(k => { t[k] += m[k]; });
  }));
  t.rate = t.marked ? (t.p / t.marked) * 100 : null;
  return t;
}
function streakOf(c, sid, iso) {
  let n = 0, d = iso;
  for (let i = 0; i < 14; i++) {
    const v = statusOf(c, d, sid);
    if (v === "a") n++;
    else if (v) break;
    d = stepISO(d, -1);
  }
  return n;
}
function atRisk(classes, iso, jy, jm) {
  const out = [];
  classes.forEach(c => c.students.forEach(s => {
    const streak = streakOf(c, s.id, iso);
    const m = monthStats(c, jy, jm, s.id);
    if (streak >= 2 || m.a >= 3) out.push({ c, s, streak, abs: m.a });
  }));
  return out.sort((x, y) => (y.streak - x.streak) || (y.abs - x.abs));
}

/* weekly attendance trend: the last n Jalali weeks (Saturday to Friday) up to iso.
   Each point is the school-wide rate over every marked student-day of that week. */
function weeklyTrend(classes, iso, n = 8) {
  const ws = stepISO(iso, -((gDow(iso) + 1) % 7));
  const out = [];
  for (let k = n - 1; k >= 0; k--) {
    const start = stepISO(ws, -7 * k);
    let p = 0, marked = 0;
    for (let d = 0; d < 7; d++) {
      const day = stepISO(start, d);
      if (day > iso) break;
      const t = sumStats(classes, day);
      p += t.p; marked += t.marked;
    }
    out.push({ iso: start, v: marked ? (p / marked) * 100 : null, marked });
  }
  return out;
}

/* ---- Backup: the whole history from the first recorded day to the latest ---- */
function historyInfo(data) {
  const days = new Set();
  let first = "", last = "", records = 0, students = 0;
  (data.classes || []).forEach(c => {
    students += (c.students || []).length;
    Object.keys(c.att || {}).forEach(iso => {
      const n = Object.keys(c.att[iso] || {}).length;
      if (!n) return;
      records += n; days.add(iso);
    });
  });
  days.forEach(iso => { if (!first || iso < first) first = iso; if (!last || iso > last) last = iso; });
  return { first, last, days: days.size, records, classes: (data.classes || []).length, students };
}
const BACKUP_APP = "hazeri-attendance";
function buildBackup(data) {
  const h = historyInfo(data);
  return {
    app: BACKUP_APP, format: 2, exportedAt: new Date().toISOString(),
    range: { from: h.first || null, to: h.last || null, days: h.days },
    counts: { classes: h.classes, students: h.students, records: h.records },
    data
  };
}
/* accepts a format-2 backup or the bare payload of older backups; throws when it is neither */
function parseBackup(text) {
  const o = JSON.parse(text);
  const payload = o && o.app === BACKUP_APP && o.data ? o.data : o;
  if (!payload || !Array.isArray(payload.classes)) throw new Error("not a backup");
  return normalizeData(payload);
}
/* merge: keeps everything that exists now and adds the file's classes, students and days;
   where both have a mark for the same student and day, the file wins */
function mergeData(cur, inc) {
  const out = JSON.parse(JSON.stringify(cur));
  inc = JSON.parse(JSON.stringify(inc));
  const byId = new Map(out.classes.map(c => [c.id, c]));
  inc.classes.forEach(ic => {
    const c = byId.get(ic.id);
    if (!c) { out.classes.push(ic); return; }
    const have = new Set(c.students.map(s => s.id));
    ic.students.forEach(s => { if (!have.has(s.id)) c.students.push(s); });
    Object.keys(ic.att).forEach(iso => { c.att[iso] = { ...(c.att[iso] || {}), ...ic.att[iso] }; });
  });
  return out;
}

/* ---- Roles and visibility ---- */
const isAdmin = () => S.role === "admin";
const allowedClasses = () => isAdmin() ? S.data.classes : S.data.classes.filter(c => (S.profile?.classIds || []).includes(c.id));
function activeClass() {
  const list = allowedClasses();
  let c = list.find(x => x.id === S.data.activeId);
  if (!c && list.length) { c = list[0]; S.data.activeId = c.id; }
  return c || null;
}
/* students: a teacher may add and edit students only in classes where the admin enabled it (class settings) */
const canManageStudents = cid => isAdmin() || ((S.profile?.classIds || []).includes(cid) && (S.profile?.studentClassIds || []).includes(cid));
const manageableClasses = () => S.data.classes.filter(c => canManageStudents(c.id));
function managedClass() {
  if (isAdmin()) return activeClass();
  const list = manageableClasses();
  return list.find(x => x.id === S.data.activeId) || list[0] || null;
}
const canExport = () => isAdmin() || S.profile?.canExport !== false;
const dateLocked = iso => !isAdmin() && !!S.profile?.onlyToday && iso !== S.today;

/* ---- App state ---- */
const S = {
  role: "", uid: null, owner: null, profile: null,
  data: emptyData(),
  date: todayISO(), today: todayISO(),
  view: "roll", month: null,
  roll: { filter: "all", q: "" },
  teachers: null,
  fb: null, db: null, generation: "", catalogReady: false, maintenance: false
};
S.month = (() => { const [jy, jm] = isoToJ(S.date); return { jy, jm }; })();

/* ---- Firebase, roles and accounts ---- */
async function loadFirebase() {
  const load = Promise.all([import(FB_CDN + "firebase-app.js"), import(FB_CDN + "firebase-auth.js"), import(FB_CDN + "firebase-firestore.js")]);
  const timeout = new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 12000));
  const [A, Au, F] = await Promise.race([load, timeout]);
  const app = A.initializeApp(FIREBASE_CONFIG);
  S.fb = { A, Au, F, app, auth: Au.getAuth(app) };
  S.db = F.getFirestore(app);
  return S.fb;
}
async function fetchTeachers() {
  const { F } = S.fb;
  const [snap, members] = await Promise.all([
    F.getDocsFromServer(F.query(F.collection(S.db, "profiles"), F.where("owner", "==", S.uid))),
    F.getDocsFromServer(F.collection(rootRef(), "members"))
  ]);
  const enrolled=new Set(members.docs.map(d=>d.id));
  return snap.docs.map(d => ({ ...d.data(), id: d.id, enrolled:enrolled.has(d.id) })).filter(t => t.role === "teacher");
}
async function saveTeacher(id, patch) {
  const { F } = S.fb;
  await F.updateDoc(F.doc(S.db, "profiles", id), patch);
}
async function sendReset(email) {
  await S.fb.Au.sendPasswordResetEmail(S.fb.auth, email);
}
async function createTeacher(p) {
  const { A, Au, F } = S.fb;
  const app2 = A.initializeApp(FIREBASE_CONFIG, "sec_" + Date.now());
  const auth2 = Au.initializeAuth(app2, { persistence: Au.inMemoryPersistence });
  try {
    const cred = await Au.createUserWithEmailAndPassword(auth2, p.email, p.password);
    const profile = {
      role: "teacher", owner: S.uid, name: p.name, phone: p.phone || "", email: p.email,
      classIds: p.classIds || [], studentClassIds: p.studentClassIds || [], active: true,
      canExport: p.canExport !== false, onlyToday: !!p.onlyToday,
      created: Date.now()
    };
    try {
      const batch=F.writeBatch(S.db);
      batch.set(F.doc(S.db, "profiles", cred.user.uid), profile);
      batch.set(F.doc(rootRef(),"members",cred.user.uid), {approved:true});
      await batch.commit();
    }
    catch (error) { await Au.deleteUser(cred.user).catch(console.error); throw error; }
    await Au.signOut(auth2);
    return { id: cred.user.uid, ...profile, enrolled:true };
  } finally {
    try { await A.deleteApp(app2); } catch (e) { /* ignore */ }
  }
}
