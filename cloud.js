/* Storage, subscriptions and classroom attendance. Every path is scoped to the
   manager's UID and the active dataset. A restore publishes one pointer. */
const rootRef = () => S.fb.F.doc(S.db, "schools", S.owner);
const versionRef = (v = S.generation) => S.fb.F.doc(rootRef(), "versions", v);
const classRef = (cid) => S.fb.F.doc(versionRef(), "classes", cid);
const dayTimestamp = (iso) => S.fb.F.Timestamp.fromDate(new Date(iso + "T00:00:00Z"));
const dayKey = (iso) => iso.replaceAll("-", "");
const isoKey = (key) => key.slice(0, 4) + "-" + key.slice(4, 6) + "-" + key.slice(6);
const ordered = (a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id);
const readDocs = (ref) => S.fb.F.getDocsFromServer(ref);
const safeId = (id) =>
  typeof id === "string" &&
  id.length > 0 &&
  new TextEncoder().encode(id).length <= 1500 &&
  !id.includes("/") &&
  !/^__.*__$/.test(id) &&
  ![".", "..", "prototype"].includes(id) &&
  !Object.hasOwn(Object.prototype, id);
const cleanMarks = (marks) =>
  Object.fromEntries(Object.entries(marks || {}).filter(([, v]) => ["p", "a", "e"].includes(v)));
function fail(message) {
  throw new Error(message);
}
function messageOf(e) {
  return e.code ? errMsg(e) : e.message;
}
function checkPayload(data) {
  const classes = new Set();
  for (const c of data.classes) {
    if (!safeId(c.id) || classes.has(c.id)) fail("شناسهٔ صنف نامعتبر یا تکراری است.");
    classes.add(c.id);
    const students = new Set();
    for (const s of c.students) {
      if (!safeId(s.id) || students.has(s.id)) fail("شناسهٔ شاگرد نامعتبر یا تکراری است.");
      students.add(s.id);
    }
    for (const [iso, marks] of Object.entries(c.att)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(iso) || stepISO(iso, 0) !== iso || !Object.keys(marks).every(safeId))
        fail("تاریخ یا شناسهٔ سوابق حاضری نامعتبر است.");
    }
  }
}
function classFields(c, order) {
  return { name: c.name, time: c.time, mode: c.mode || "", subject: c.subject, deleted: false, order };
}
function studentFields(s, order) {
  return { name: s.name, father: s.father, reg: s.reg, ex: s.ex, phone: "", note: s.note, order };
}
function eventFields(action, detail) {
  return {
    action,
    detail,
    actor: S.profile.name,
    actorUid: S.uid,
    role: S.role,
    ts: S.fb.F.serverTimestamp(),
  };
}
function eventFrom(doc) {
  const d = doc.data();
  return { ...d, id: doc.id, ts: d.ts?.toMillis?.() ?? d.ts ?? Date.now() };
}
function addEvent(batch, action, detail) {
  const F = S.fb.F;
  batch.set(F.doc(F.collection(versionRef(), "events")), eventFields(action, detail));
}
function writeBatchEdit(edit, action, detail) {
  const batch = S.fb.F.writeBatch(S.db);
  edit(batch);
  if (action) addEvent(batch, action, detail);
  return batch.commit();
}
async function readFull(v = S.generation, period = null) {
  const F = S.fb.F,
    ref = versionRef(v);
  const [meta, classes, events] = await Promise.all([
    F.getDocFromServer(ref),
    readDocs(F.query(F.collection(ref, "classes"), F.where("deleted", "==", false))),
    readDocs(F.query(F.collection(ref, "events"), F.orderBy("ts", "desc"), F.limit(150))),
  ]);
  if (!meta.exists()) fail("مشخصات مرکز پیدا نشد.");
  const list = await Promise.all(
    classes.docs.map(async (d) => {
      const [students, days] = await Promise.all([
        readDocs(F.collection(d.ref, "students")),
        readDocs(period ? rangeQuery(d.ref, ...period) : F.collection(d.ref, "days")),
      ]);
      return {
        ...d.data(),
        id: d.id,
        students: students.docs.map((s) => ({ ...s.data(), id: s.id })).sort(ordered),
        att: Object.fromEntries(days.docs.map((day) => [isoKey(day.id), day.data().marks])),
      };
    }),
  );
  return normalizeData({ ...meta.data(), classes: list.sort(ordered), auditLog: events.docs.map(eventFrom) });
}
function* dataDocuments(ref, data) {
  const F = S.fb.F;
  yield [ref, { inst: data.inst, settings: data.settings }];
  for (const [i, c] of data.classes.entries()) {
    const cls = F.doc(ref, "classes", c.id);
    yield [cls, classFields(c, i)];
    for (const [j, s] of c.students.entries()) yield [F.doc(cls, "students", s.id), studentFields(s, j)];
    for (const [iso, marks] of Object.entries(c.att))
      yield [F.doc(cls, "days", dayKey(iso)), { date: dayTimestamp(iso), marks }];
  }
  for (const a of data.auditLog) {
    yield [
      F.doc(F.collection(ref, "events")),
      {
        role: a.role || "admin",
        actor: a.actor || "",
        action: a.action || "",
        detail: a.detail || "",
        ts: F.Timestamp.fromMillis(Number(a.ts) || 0),
        actorUid: a.actorUid || "",
      },
    ];
  }
}
// A failed upload leaves the previous dataset live. A second admin cannot
// publish or cancel another operation accidentally (compare the lock token).
async function setPointer(expected, next) {
  const F = S.fb.F,
    ref = rootRef();
  await F.runTransaction(S.db, async (tx) => {
    const snap = await tx.get(ref),
      state = snap.exists() ? snap.data() : { live: "", staging: "" };
    if (state.live !== expected.live || state.staging !== expected.staging)
      fail("وضعیت مرکز تغییر کرد. صفحه را تازه کنید.");
    tx.set(ref, next);
  });
}
let workingVersion = "";
async function stageData(live, makeData) {
  const v = crypto.randomUUID(),
    pointer = { live, staging: v };
  const stage = versionRef(v),
    F = S.fb.F;
  if (workingVersion) fail("یک انتقال در جریان است.");
  workingVersion = v;
  try {
    await setPointer({ live, staging: "" }, pointer);
    try {
      const data = await makeData();
      checkPayload(data);
      let batch = F.writeBatch(S.db),
        n = 0;
      for (const [ref, value] of dataDocuments(stage, data)) {
        batch.set(ref, value);
        if (++n === 200) {
          await batch.commit();
          batch = F.writeBatch(S.db);
          n = 0;
        }
      }
      if (n) await batch.commit();
      await setPointer(pointer, { live: v, staging: "" });
    } catch (e) {
      await setPointer(pointer, { live, staging: "" }).catch(console.error);
      throw e;
    }
  } finally {
    workingVersion = "";
  }
}
async function migrateLegacy() {
  const F = S.fb.F,
    legacy = F.doc(S.db, "teachers", S.owner);
  await stageData("", async () => {
    const snap = await F.getDocFromServer(legacy);
    if (snap.exists()) {
      if (typeof snap.data().json !== "string")
        fail("سند قدیمی قابل خواندن نیست. ابتدا پشتیبان را بررسی کنید.");
      return parseBackup(snap.data().json);
    }
    const data = emptyData();
    data.classes.push(newClass("صنف اول"));
    return data;
  });
}

let session = 0,
  profileStop = null,
  schoolStop = null,
  catalogStops = [],
  viewStops = [];
const rosters = new Map();
let rosterChanged = null;
let viewKey = "",
  viewPhase = "",
  viewError = "",
  catalogEpoch = 0,
  viewEpoch = 0,
  catalogProblem = "";
let pointer = null,
  dashboardHistory = false,
  fullHistory = null;
function stopView() {
  viewEpoch++;
  rosterChanged = null;
  for (const stop of viewStops.splice(0)) stop();
  viewKey = "";
  viewPhase = "";
  viewError = "";
}
function stopCatalog() {
  catalogEpoch++;
  stopView();
  for (const r of rosters.values()) r.stop();
  rosters.clear();
  for (const stop of catalogStops.splice(0)) stop();
  S.catalogReady = false;
  S.data = emptyData();
  fullHistory = null;
  catalogProblem = "";
}
function resetCloudSession() {
  stopTeacherDirectory();
  bulkUndo.clear();
  syncFailure = "";
  clearTimeout(retryTimer);
  session++;
  stopCatalog();
  profileStop?.();
  schoolStop?.();
  profileStop = schoolStop = null;
  S.uid = S.owner = S.profile = null;
  S.role = S.generation = "";
  S.teachers = null;
  S.maintenance = false;
  pointer = null;
  dashboardHistory = false;
  closeModal();
  for (const id of ["main", "classPick", "meName", "meAv", "instName", "instSub", "toasts"])
    document.getElementById(id).replaceChildren();
}
function blockAccess(message) {
  authMessage = message;
  resetCloudSession();
  showAuth(message);
  if (S.fb.auth.currentUser) S.fb.Au.signOut(S.fb.auth).catch(console.error);
}
function startCloud(user) {
  resetCloudSession();
  if (!user) {
    showAuth(authMessage);
    return;
  }
  const F = S.fb.F,
    token = session;
  S.uid = user.uid;
  profileStop = F.onSnapshot(
    F.doc(S.db, "profiles", user.uid),
    { includeMetadataChanges: true },
    (snap) => {
      if (session !== token || snap.metadata.fromCache || snap.metadata.hasPendingWrites) return;
      const p = snap.data();
      if (
        !p ||
        p.active !== true ||
        !p.owner ||
        !(p.role === "teacher" || (p.role === "admin" && p.owner === user.uid))
      ) {
        authMessage = "حساب فعال و تأییدشده‌ای پیدا نشد. با مدیر مرکز تماس بگیرید.";
        blockAccess(authMessage);
        return;
      }
      if (JSON.stringify(p) === JSON.stringify(S.profile)) return;
      authMessage = "";
      closeModal();
      schoolStop?.();
      stopCatalog();
      document.getElementById("main").replaceChildren();
      S.profile = p;
      S.owner = p.owner;
      S.role = p.role;
      pointer = null;
      S.generation = "";
      S.view = "roll";
      S.date = S.today = todayISO();
      const [jy, jm] = isoToJ(S.date);
      S.month = { jy, jm };
      const profile = p;
      schoolStop = F.onSnapshot(
        rootRef(),
        { includeMetadataChanges: true },
        (d) => {
          if (
            session !== token ||
            profile !== S.profile ||
            d.metadata.fromCache ||
            d.metadata.hasPendingWrites
          )
            return;
          const state = d.exists() ? d.data() : { live: "", staging: "" };
          const changed = state.live !== S.generation;
          pointer = state;
          S.maintenance = !!state.staging;
          if (changed || !state.live) {
            stopCatalog();
            S.generation = state.live;
            closeModal();
            if (state.live) startCatalog();
          }
          if (S.maintenance) closeModal();
          showApp();
          render();
          if (!S.maintenance && state.live) flushAttendance();
        },
        (e) => {
          if (session === token && S.profile === profile) blockAccess(errMsg(e));
        },
      );
    },
    (e) => {
      if (session === token) blockAccess(errMsg(e));
    },
  );
}
function startCatalog() {
  const F = S.fb.F,
    epoch = catalogEpoch,
    ref = versionRef(),
    ids = [...new Set(S.profile.classIds || [])].filter(safeId);
  const seen = new Set(),
    expected = isAdmin() ? 2 : 1 + ids.length;
  function watch(key, target, receive) {
    catalogStops.push(
      F.onSnapshot(
        target,
        { includeMetadataChanges: true },
        (snap) => {
          if (catalogEpoch !== epoch || (!seen.has(key) && snap.metadata.fromCache)) return;
          receive(snap);
          seen.add(key);
          S.catalogReady = seen.size === expected;
          if (S.catalogReady) {
            render();
            flushAttendance();
          }
        },
        (e) => {
          if (catalogEpoch === epoch) {
            catalogProblem = errMsg(e);
            S.catalogReady = false;
            render();
          }
        },
      ),
    );
  }
  watch("meta", ref, (d) => {
    S.data.inst = cleanInst(d.data()?.inst);
    S.data.settings = cleanSettings(d.data()?.settings);
  });
  function keep(d) {
    const old = S.data.classes.find((c) => c.id === d.id);
    return { ...(old || { students: [], att: {} }), ...d.data(), id: d.id };
  }
  if (isAdmin())
    watch("list", F.query(F.collection(ref, "classes"), F.where("deleted", "==", false)), (q) => {
      S.data.classes = q.docs.map(keep).sort(ordered);
    });
  else
    for (const id of ids)
      watch("class:" + id, F.doc(ref, "classes", id), (d) => {
        const prev = S.data.classes.filter((c) => c.id !== id);
        if (d.exists() && !d.data().deleted) prev.push(keep(d));
        S.data.classes = prev.sort(ordered);
      });
}
function rangeQuery(cls, start, end) {
  const F = S.fb.F;
  return F.query(
    F.collection(cls, "days"),
    F.orderBy(F.documentId()),
    F.startAt(dayKey(start)),
    F.endAt(dayKey(end)),
  );
}
// Keep the roster subscription when only the attendance date or month changes.
function watchRosters(ids) {
  for (const [id, r] of rosters)
    if (!ids.includes(id)) {
      r.stop();
      rosters.delete(id);
    }
  const F = S.fb.F;
  for (const id of ids) {
    if (rosters.has(id)) continue;
    const r = { ready: false, error: "" };
    rosters.set(id, r);
    r.stop = F.onSnapshot(
      F.collection(classRef(id), "students"),
      { includeMetadataChanges: true },
      (q) => {
        if (rosters.get(id) !== r || (!r.ready && q.metadata.fromCache)) return;
        const c = S.data.classes.find((c) => c.id === id);
        if (c) c.students = q.docs.map((d) => ({ ...d.data(), id: d.id })).sort(ordered);
        r.ready = true;
        rosterChanged?.();
      },
      (e) => {
        if (rosters.get(id) === r) {
          r.error = errMsg(e);
          rosterChanged?.();
        }
      },
    );
  }
}
// Reuse listeners while a filter, a mark, or search text changes. Switch all
// listeners at a view boundary so stale dates cannot populate a new report.
function ensureView() {
  if (!S.catalogReady || S.maintenance) return;
  const F = S.fb.F,
    view = S.view,
    active = view === "classes" ? managedClass() : activeClass();
  const ids =
    view === "dashboard"
      ? S.data.classes.map((c) => c.id)
      : active && ["roll", "classes", "monthly"].includes(view)
        ? [active.id]
        : [];
  const key = JSON.stringify([view, ids, S.date, S.month.jy, S.month.jm, dashboardHistory, S.generation]);
  if (key === viewKey) return;
  stopView();
  viewKey = key;
  viewPhase = "loading";
  const epoch = viewEpoch,
    waits = new Set(),
    ready = new Set();
  let scheduled = false;
  function repaint() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      if (viewEpoch === epoch) render();
    });
  }
  function refreshPhase() {
    const rosterError = [...rosters.values()].find((r) => r.error)?.error;
    if (rosterError) {
      viewError = rosterError;
      viewPhase = "error";
      repaint();
      return;
    }
    if (!viewError && ready.size === waits.size && [...rosters.values()].every((r) => r.ready)) {
      viewPhase = "ready";
      repaint();
    }
  }
  watchRosters(ids);
  rosterChanged = refreshPhase;
  function watch(label, target, receive) {
    waits.add(label);
    viewStops.push(
      F.onSnapshot(
        target,
        { includeMetadataChanges: true },
        (snap) => {
          if (viewEpoch !== epoch || (!ready.has(label) && snap.metadata.fromCache)) return;
          receive(snap);
          ready.add(label);
          refreshPhase();
        },
        (e) => {
          if (viewEpoch === epoch) {
            viewError = errMsg(e);
            viewPhase = "error";
            repaint();
          }
        },
      ),
    );
  }
  for (const id of ids) {
    const ref = classRef(id),
      current = () => S.data.classes.find((c) => c.id === id);
    if (!["classes", "monthly", "roll", "dashboard"].includes(view)) continue;
    if (view === "classes") continue;
    if (view === "monthly" || (view === "dashboard" && dashboardHistory)) {
      const days = monthDays(S.month.jy, S.month.jm);
      const from = view === "monthly" ? days[0].iso : stepISO(S.date, -55);
      const to = view === "monthly" ? days.at(-1).iso : S.date;
      watch("period:" + id, rangeQuery(ref, from, to), (q) => {
        const c = current();
        if (!c) return;
        c.att = Object.fromEntries(q.docs.map((d) => [isoKey(d.id), cleanMarks(d.data().marks)]));
        overlayAttendance(c);
      });
    } else {
      const iso = S.date;
      watch("day:" + id, F.doc(ref, "days", dayKey(iso)), (d) => {
        const c = current();
        if (!c) return;
        c.att = { [iso]: cleanMarks(d.data()?.marks) };
        overlayAttendance(c);
      });
    }
  }
  if (view === "dashboard")
    watch(
      "events",
      F.query(F.collection(versionRef(), "events"), F.orderBy("ts", "desc"), F.limit(8)),
      (q) => {
        S.data.auditLog = q.docs.map(eventFrom);
      },
    );
  refreshPhase();
}

// Only pending marks are retained on disk. Rosters and the Firestore cache
// stay in memory. Each edit has its own key, including the account and version.
const outboxPrefix = () => "hazeri.queue.2:" + S.uid + ":" + S.owner + ":";
let draining = null,
  lastStamp = 0,
  syncFailure = "",
  retryTimer = null;
function entries() {
  if (!S.uid || !S.owner) return [];
  const prefix = outboxPrefix(),
    rows = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key?.startsWith(prefix)) rows.push({ key, ...JSON.parse(localStorage.getItem(key)) });
  }
  return rows.sort((a, b) => a.key.localeCompare(b.key));
}
function overlayAttendance(c) {
  for (const row of entries()) {
    if (row.v !== S.generation || row.cid !== c.id || row.error) continue;
    for (const [sid, value] of Object.entries(row.marks)) setStatus(c, row.iso, sid, value);
  }
}
function syncState() {
  const rows = entries();
  if (syncFailure || rows.some((r) => r.error || r.v !== S.generation)) return "err";
  if (rows.length) return "pending";
  return navigator.onLine ? "ok" : "offline";
}
function queueMarks(c, marks, bulk = false) {
  if (!S.catalogReady || viewPhase !== "ready" || S.maintenance || dateLocked(S.date)) return;
  const stamp = Math.max(Date.now(), lastStamp + 1);
  lastStamp = stamp;
  const key = outboxPrefix() + stamp + "-" + crypto.randomUUID();
  try {
    localStorage.setItem(
      key,
      JSON.stringify({ v: S.generation, cid: c.id, iso: S.date, marks, bulk, created: stamp }),
    );
  } catch {
    toast("فضای ذخیرهٔ مرورگر در دسترس نیست. حاضری ثبت نشد.", "bad");
    return;
  }
  rememberBulkChanges(c, marks, bulk);
  for (const [sid, value] of Object.entries(marks)) setStatus(c, S.date, sid, value);
  render();
  flushAttendance();
  return true;
}
async function drainRows(token) {
  if (!navigator.onLine || !S.catalogReady || S.maintenance) return;
  const F = S.fb.F;
  while (session === token && S.catalogReady && !S.maintenance) {
    const row = entries().find((r) => r.v === S.generation && !r.error);
    if (!row) return;
    const { key, ...saved } = row;
    try {
      const ref = F.doc(classRef(row.cid), "days", dayKey(row.iso));
      await F.setDoc(ref, { date: dayTimestamp(row.iso), marks: row.marks }, { merge: true });
      if (row.bulk && session === token) {
        const event = F.doc(versionRef(), "events", key.slice(key.lastIndexOf(":") + 1));
        const c = S.data.classes.find((c) => c.id === row.cid);
        // The supplementary activity entry never blocks delivery of confirmed marks.
        if (c) F.setDoc(event, eventFields("حاضری گروهی", c.name + " · " + row.iso)).catch(console.error);
      }
      localStorage.removeItem(key);
      syncFailure = "";
    } catch (e) {
      if (session !== token) return;
      if (["permission-denied", "invalid-argument", "not-found", "failed-precondition"].includes(e.code)) {
        saved.error = errMsg(e);
        localStorage.setItem(key, JSON.stringify(saved));
        stopView();
        render();
        continue;
      }
      syncFailure = messageOf(e);
      clearTimeout(retryTimer);
      retryTimer = setTimeout(flushAttendance, 15000);
      return;
    }
  }
}
function flushAttendance() {
  if (draining || !S.uid || !S.catalogReady || !entries().some((r) => !r.error && r.v === S.generation))
    return;
  const token = session,
    name = outboxPrefix();
  const run = () => (session === token ? drainRows(token) : undefined);
  draining = (navigator.locks ? navigator.locks.request(name, run) : Promise.resolve().then(run))
    .catch((e) => {
      if (session === token) syncFailure = messageOf(e);
    })
    .finally(() => {
      draining = null;
      renderSync();
      if (session !== token) flushAttendance();
    });
}
function pendingDialog() {
  const rows = entries();
  if (!rows.length) {
    if (viewPhase === "error" || catalogProblem) location.reload();
    return;
  }
  const failed = rows.filter((r) => r.error || r.v !== S.generation);
  const msg = failed.length
    ? "بعضی ثبت‌ها به علت تغییر دسترسی، تاریخ یا نسخهٔ مرکز تأیید نشده‌اند. برای پیگیری، فهرست را به مدیر بدهید."
    : "حاضری در همین دستگاه نگهداری می‌شود و با اتصال دوباره ارسال خواهد شد.";
  openModal(
    "حاضری در انتظار تأیید",
    "<p>" +
      msg +
      "</p><p>" +
      fa(rows.length) +
      ' ثبت در صف</p><button type="button" class="btn" id="queueFile">دانلود جزئیات صف</button>',
    {
      saveText: failed.length ? "تلاش دوباره" : "بستن",
      onSave: () => {
        for (const { key, ...r } of failed)
          if (r.v === S.generation) {
            delete r.error;
            localStorage.setItem(key, JSON.stringify(r));
          }
        syncFailure = "";
        flushAttendance();
      },
    },
  );
  $("#queueFile").onclick = () =>
    download(
      "hazeri-unsent-" + todayISO() + ".json",
      JSON.stringify(
        rows.map(({ key, ...r }) => r),
        null,
        2,
      ),
      "application/json",
    );
  if (failed.length) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn danger";
    b.textContent = "حذف ثبت‌های ردشده از این دستگاه";
    b.onclick = () =>
      confirmBox(
        "حذف ثبت‌های ردشده",
        "پس از بررسی جزئیات، این ثبت‌ها از صف دستگاه پاک شوند؟",
        "حذف",
        () => {
          failed.forEach((r) => localStorage.removeItem(r.key));
          stopView();
          render();
        },
        true,
      );
    $("#modalRoot .modal-body").append(b);
  }
}
