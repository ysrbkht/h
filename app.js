/* ==========================================================================
   app.js: views, actions, modals and startup. Uses helpers from core.js.
   ========================================================================== */

const ICON = {
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
  check: '<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 12.5l2.7 2.7L16 9.5"/>',
  chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.7c1.6.9 2.6 2.7 2.9 5.3"/>',
  team: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>',
  gear: '<path d="M10.14 4.53 L10.37 1.73 A10.4 10.4 0 0 1 13.63 1.73 L13.86 4.53 A7.7 7.7 0 0 1 15.97 5.40 L18.11 3.59 A10.4 10.4 0 0 1 20.41 5.89 L18.60 8.03 A7.7 7.7 0 0 1 19.47 10.14 L22.27 10.37 A10.4 10.4 0 0 1 22.27 13.63 L19.47 13.86 A7.7 7.7 0 0 1 18.60 15.97 L20.41 18.11 A10.4 10.4 0 0 1 18.11 20.41 L15.97 18.60 A7.7 7.7 0 0 1 13.86 19.47 L13.63 22.27 A10.4 10.4 0 0 1 10.37 22.27 L10.14 19.47 A7.7 7.7 0 0 1 8.03 18.60 L5.89 20.41 A10.4 10.4 0 0 1 3.59 18.11 L5.40 15.97 A7.7 7.7 0 0 1 4.53 13.86 L1.73 13.63 A10.4 10.4 0 0 1 1.73 10.37 L4.53 10.14 A7.7 7.7 0 0 1 5.40 8.03 L3.59 5.89 A10.4 10.4 0 0 1 5.89 3.59 L8.03 5.40 A7.7 7.7 0 0 1 10.14 4.53 Z"/><circle cx="12" cy="12" r="3.1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  chevR: '<path d="M9 6l6 6-6 6"/>',
  chevL: '<path d="M15 6l-6 6 6 6"/>',
  down: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
  up: '<path d="M12 21V9M7 14l5-5 5 5M4 3h16"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v4M12 17.5v.01"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 22l5-3 5 3-1.5-8"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3"/>',
  file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'
};
const ic = (n, s = 18) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ""}</svg>`;

const $ = (sel, root = document) => root.querySelector(sel);
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initial = n => esc(String(n || "").trim().charAt(0) || "؟");
const fv = (form, name) => String(form.elements.namedItem(name)?.value ?? "").trim();
const fields = form => { const o = {}; new FormData(form).forEach((v, k) => { if (typeof v === "string") o[k] = v.trim(); }); return o; };
const fld = (label, name, value = "", hint = "", type = "text") =>
  `<label class="field"><span>${esc(label)}</span><input class="input${type === "email" || /phone|reg|ex/.test(name) ? " ltr" : ""}" type="${type}" name="${name}" value="${esc(value)}" placeholder="${esc(hint)}" autocomplete="off"></label>`;
const fmtJ = iso => { const [y, m, d] = isoToJ(iso); return `${fa(d)} ${J_MONTHS[m - 1]} ${fa(y)}`; };
const genPassword = () => { const c = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"; let s = ""; for (let i = 0; i < 10; i++) s += c[Math.floor(Math.random() * c.length)]; return s; };

const NAV = {
  dashboard: { label: "داشبورد", short: "داشبورد", title: "داشبورد", sub: "وضعیت حاضری امروز و هشدارها", icon: "home" },
  roll: { label: "حاضری روزانه", short: "حاضری", title: "حاضری روزانه", sub: "ثبت حضور و غیاب شاگردان", icon: "check" },
  monthly: { label: "گزارش ماهانه", short: "گزارش", title: "گزارش ماهانه", sub: "ماتریس حضور و خروجی PDF و CSV", icon: "chart" },
  classes: { label: "صنف‌ها و شاگردان", short: "صنف‌ها", title: "صنف‌ها و شاگردان", sub: "ساخت صنف، فهرست و ویرایش شاگردان", icon: "users" },
  teachers: { label: "مدرسان", short: "مدرسان", title: "مدرسان و دسترسی‌ها", sub: "حساب مدرس، صنف‌های مجاز و مجوزها", icon: "team" },
  settings: { label: "تنظیمات", short: "تنظیمات", title: "تنظیمات", sub: "مشخصات و پشتیبان‌گیری", icon: "gear" }
};
const navItems = () => isAdmin() ? ["dashboard", "roll", "monthly", "classes", "teachers", "settings"] : manageableClasses().length ? ["roll", "classes", "monthly"] : ["roll", "monthly"];
/* a teacher sees the classes page as a plain student list */
const navMeta = id => id === "classes" && !isAdmin()
  ? { ...NAV.classes, label: "شاگردان", short: "شاگردان", title: "شاگردان صنف", sub: "افزودن و ویرایش شاگردان صنف‌های شما" }
  : NAV[id];
const navBtn = (id, bottom) => {
  const n = navMeta(id), on = S.view === id;
  return `<button type="button" class="${bottom ? "bn" : "nl"}${on ? " active" : ""}" data-view="${id}"${on ? ' aria-current="page"' : ""}>${ic(n.icon, bottom ? 20 : 18)}<span>${esc(bottom ? n.short : n.label)}</span></button>`;
};

/* ---------- feedback ---------- */
function toast(msg, type = "") {
  const el = document.createElement("div");
  el.className = "toast " + type;
  el.textContent = msg;
  $("#toasts").appendChild(el);
  setTimeout(() => el.remove(), 3000);
}
const errMsg = e => ({
  "auth/email-already-in-use": "این ایمیل قبلاً ثبت شده است.",
  "auth/invalid-email": "فرمت ایمیل درست نیست.",
  "auth/weak-password": "رمز عبور باید حداقل ۶ حرف باشد.",
  "auth/invalid-credential": "ایمیل یا رمز عبور اشتباه است.",
  "auth/wrong-password": "ایمیل یا رمز عبور اشتباه است.",
  "auth/user-not-found": "ایمیل یا رمز عبور اشتباه است.",
  "auth/too-many-requests": "تلاش‌های ناموفق زیاد بوده؛ چند دقیقه بعد دوباره امتحان کنید.",
  "auth/network-request-failed": "اتصال به اینترنت برقرار نیست.",
  "permission-denied": "دسترسی Firestore مجاز نیست؛ قاعده‌های امنیتی را بررسی کنید."
})[e?.code] || "خطا رخ داد؛ دوباره تلاش کنید.";
function renderSync() {
  const el = $("#syncPill");
  if (!el) return;
  el.className = "sync" + (S.sync === "saving" ? " saving" : S.sync === "err" ? " err" : "");
  el.querySelector(".txt").textContent = S.sync === "saving" ? "در حال ذخیره…" : S.sync === "err" ? "ذخیره نشد؛ برای تلاش دوباره بزنید" : "ذخیره شد";
}

/* ---------- modal ---------- */
function closeModal() { const r = $("#modalRoot"); r.hidden = true; r.innerHTML = ""; }
function openModal(title, body, { saveText = "ذخیره", onSave = null, danger = false, wide = false } = {}) {
  const root = $("#modalRoot");
  root.innerHTML = `<div class="modal-back"><form class="modal${wide ? " wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}" novalidate>
    <div class="modal-head"><h3>${esc(title)}</h3><button type="button" class="ibtn sm" data-close aria-label="بستن">${ic("x", 16)}</button></div>
    <div class="modal-body">${body}</div>
    <div class="modal-foot"><button type="button" class="btn ghost" data-close>${onSave ? "انصراف" : "بستن"}</button>${onSave ? `<button type="submit" class="btn ${danger ? "danger-solid" : "primary"}">${esc(saveText)}</button>` : ""}</div>
  </form></div>`;
  root.hidden = false;
  const form = root.querySelector("form");
  root.querySelector(".modal-back").addEventListener("click", e => {
    if (e.target.classList.contains("modal-back") || e.target.closest("[data-close]")) closeModal();
  });
  form.addEventListener("submit", e => { e.preventDefault(); if (!onSave || onSave(form) !== false) closeModal(); });
  setTimeout(() => { const f = form.querySelector("input:not([type=checkbox]),select,textarea"); if (f) f.focus(); }, 30);
  return form;
}
function confirmBox(title, msg, okText, onOk, danger = false) {
  openModal(title, `<p class="confirm-msg">${esc(msg)}</p>`, { saveText: okText, danger, onSave: () => { onOk(); return true; } });
}

/* ---------- shared visuals ---------- */
const segBar = st => {
  if (!st.total) return `<div class="seg-bar"></div>`;
  const label = `حاضر ${fa(st.p)}، غایب ${fa(st.a)}، رخصت ${fa(st.e)}، ثبت‌نشده ${fa(st.u)}`;
  return `<div class="seg-bar" role="img" aria-label="${esc(label)}">${[["p", st.p], ["a", st.a], ["e", st.e], ["u", st.u]].filter(x => x[1]).map(([k, v]) => `<span class="s-${k}" style="flex:${v}"></span>`).join("")}</div>`;
};
const legend = st => [["p", st.p], ["a", st.a], ["e", st.e], ["u", st.u]]
  .map(([k, v]) => `<span class="lg"><i class="dot s-${k}"></i>${k === "u" ? "ثبت‌نشده" : STATUS_LABEL[k]} <b>${fa(v)}</b></span>`).join("");
const emptyState = (title, text, action = "") => `<div class="empty"><div class="empty-ic">${ic("users", 26)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p>${action}</div>`;
const noClassState = () => isAdmin()
  ? emptyState("هنوز صنفی ثبت نشده", "برای شروع، اولین صنف را بسازید.", `<button class="btn primary" data-act="new-class">${ic("plus", 16)} صنف جدید</button>`)
  : emptyState("صنفی به شما اختصاص داده نشده", "لطفاً از مدیر بخواهید صنف‌های شما را فعال کند.");
const kpi = (label, value) => `<div class="kpi"><span>${esc(label)}</span><b>${value}</b></div>`;
function dateNav(iso) {
  return `<div class="daynav">
    <button type="button" class="ibtn" data-act="day-prev" aria-label="روز قبل">${ic("chevR", 18)}</button>
    <div class="daynav-label">${esc(fmtDateFa(iso))}</div>
    <button type="button" class="ibtn" data-act="day-next" aria-label="روز بعد" ${iso >= S.today ? "disabled" : ""}>${ic("chevL", 18)}</button>
    ${iso !== S.today ? '<button type="button" class="btn sm ghost" data-act="day-today">امروز</button>' : ""}
  </div>`;
}
function areaChart(points, W = 600) {
  const H = W < 420 ? 220 : 260, PL = 24, PR = 46, T = 22, B = 42, n = points.length;
  const x = i => PL + (W - PL - PR) * (n === 1 ? 0.5 : 1 - i / (n - 1)); // right-to-left time axis
  const y = v => T + (H - T - B) * (1 - v / 100);
  const pts = points.map((p, i) => (p.v == null ? null : [x(i), y(p.v)]));
  const solid = pts.filter(Boolean);
  const path = solid.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = solid.length ? `${path} L${solid[solid.length - 1][0].toFixed(1)},${H - B} L${solid[0][0].toFixed(1)},${H - B} Z` : "";
  const grid = [0, 50, 100].map(v => `<line x1="${PL}" x2="${W - PR}" y1="${y(v)}" y2="${y(v)}" class="gl"/><text x="${W - PR + 8}" y="${y(v) + 4}" class="gt" text-anchor="start">${fa(v)}٪</text>`).join("");
  const lastIdx = pts.map((p, i) => (p ? i : -1)).filter(i => i >= 0).pop();
  const r = W < 420 ? 3.5 : 4.5;
  const dots = pts.map((p, i) => (p ? `<circle cx="${p[0]}" cy="${p[1]}" r="${i === lastIdx ? r + 1.5 : r}" class="gd${i === lastIdx ? " last" : ""}"><title>${esc("هفتهٔ " + fmtDateShort(points[i].iso))}: ${pct(points[i].v)}</title></circle>` : "")).join("");
  const val = lastIdx != null && lastIdx >= 0 ? `<text x="${pts[lastIdx][0]}" y="${pts[lastIdx][1] - 12}" class="gv" text-anchor="middle">${pct(points[lastIdx].v)}</text>` : "";
  const labels = points.map((p, i) => {
    const [, jm, jd] = isoToJ(p.iso), prev = i ? isoToJ(points[i - 1].iso)[1] : 0;
    return `<text x="${x(i)}" y="${H - 20}" class="gx" text-anchor="middle">${fa(jd)}</text>` + (jm !== prev ? `<text x="${x(i)}" y="${H - 6}" class="gx sub" text-anchor="middle">${J_MONTHS[jm - 1]}</text>` : "");
  }).join("");
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="روند هفتگی حضور"><defs><linearGradient id="fillG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--accent)" stop-opacity=".3"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#fillG)"/><path d="${path}" class="gp"/>${dots}${val}${labels}</svg>`;
}
let chartData = null;
function fitCharts() {
  const box = $(".chart-box");
  if (!box || !chartData) return;
  const w = Math.round(box.clientWidth);
  if (w > 120 && box.dataset.w !== String(w)) { box.dataset.w = String(w); box.innerHTML = areaChart(chartData, w); }
}

/* ---------- views ---------- */
function vDashboard() {
  const cls = S.data.classes, iso = S.date, [jy, jm] = isoToJ(iso);
  if (!cls.length) return noClassState();
  const st = sumStats(cls, iso);
  const risk = atRisk(cls, iso, jy, jm);
  const mt = monthTotals(cls, jy, jm);
  const doneN = cls.filter(c => c.students.length && dayStats(c, iso).u === 0).length;
  const absent = [];
  cls.forEach(c => c.students.forEach(s => { if (statusOf(c, iso, s.id) === "a") absent.push({ c, s }); }));
  const trend = [];
  chartData = trend;
  trend.push(...weeklyTrend(cls, iso, 8));

  const cards = cls.map(c => {
    const d = dayStats(c, iso), done = c.students.length && d.u === 0;
    return `<article class="cls-card">
      <header><div><h3>${esc(c.name)}</h3><p>${esc(c.teacher || "مدرس ثبت نشده")}</p></div>${done ? '<span class="tag ok">تکمیل</span>' : `<span class="tag">${fa(d.marked)} از ${fa(d.total)}</span>`}</header>
      ${segBar(d)}
      <footer><span class="tally"><b class="t-p">${fa(d.p)}</b> حاضر · <b class="t-a">${fa(d.a)}</b> غایب</span><button class="btn sm" data-act="open-roll" data-cid="${c.id}">ثبت حاضری</button></footer>
    </article>`;
  }).join("");

  const riskRows = risk.slice(0, 8).map(r => {
    return `<div class="list-row"><span class="avatar sm">${initial(r.s.name)}</span><div class="grow"><strong>${esc(r.s.name)}</strong><small>${esc(r.c.name)}</small></div>${r.streak >= 2 ? `<span class="tag bad">${fa(r.streak)} روز متوالی</span>` : `<span class="tag warn">${fa(r.abs)} غیبت ماهانه</span>`}</div>`;
  }).join("");

  const absentRows = absent.slice(0, 8).map(({ c, s }) => `<div class="list-row"><span class="avatar sm">${initial(s.name)}</span><div class="grow"><strong>${esc(s.name)}</strong><small>${esc(c.name)}</small></div></div>`).join("");
  const audit = S.data.auditLog.slice(0, 8).map(a => `<div class="list-row"><div class="grow"><strong>${esc(a.actor)} · ${esc(a.action)}</strong><small>${esc(a.detail)} · ${new Date(a.ts).toLocaleTimeString("fa-AF", { hour: "2-digit", minute: "2-digit" })}</small></div></div>`).join("");

  return `
    <div class="toolbar">${dateNav(iso)}</div>
    <section class="hero">
      <div class="hero-main">
        <span class="kicker">حضور امروز · ${esc(fmtDateFa(iso))}</span>
        <div class="big">${st.rate == null ? "—" : fa(Math.round(st.rate))}<small>٪</small></div>
        <p>${fa(st.marked)} از ${fa(st.total)} شاگرد ثبت شده${st.total > st.marked ? `؛ ${fa(st.u)} نفر باقی مانده` : ""}</p>
      </div>
      <div class="hero-side">
        ${segBar(st)}
        <div class="legend">${legend(st)}</div>
      </div>
    </section>
    <section class="kpis">
      ${kpi("صنف‌های تکمیل‌شده", `${fa(doneN)} <small>از ${fa(cls.length)}</small>`)}
      ${kpi("شاگردان امروز", fa(st.total))}
      ${kpi("نرخ حضور این ماه", pct(mt.rate))}
      ${kpi("نیازمند پیگیری", fa(risk.length))}
    </section>
    <div class="grid-2">
      <section class="card">
        <div class="card-h"><div><h2>روند هفتگی</h2><p class="muted small">میانگین درصد حضور در همه صنف‌ها، ۸ هفتهٔ اخیر</p></div></div>
        <div class="chart-box">${areaChart(trend)}</div>
      </section>
      <section class="card">
        <div class="card-h"><div><h2>غایبان امروز</h2><p class="muted small">${fa(absent.length)} شاگرد</p></div></div>
        ${absentRows ? `<div class="list">${absentRows}</div>` : '<p class="muted">امروز غایبی ثبت نشده است.</p>'}
      </section>
    </div>
    <section class="card">
      <div class="card-h"><div><h2>صنف‌ها</h2><p class="muted small">برای ثبت یا بررسی، روی هر صنف بزنید</p></div></div>
      <div class="cls-grid">${cards}</div>
    </section>
    <div class="grid-2">
      <section class="card">
        <div class="card-h"><div><h2>هشدار غیبت‌های مکرر</h2><p class="muted small">دو غیبت متوالی یا سه غیبت در ماه</p></div></div>
        ${riskRows ? `<div class="list">${riskRows}</div>` : '<p class="muted">هشداری وجود ندارد.</p>'}
      </section>
      <section class="card">
        <div class="card-h"><div><h2>آخرین فعالیت‌ها</h2></div></div>
        ${audit ? `<div class="list">${audit}</div>` : '<p class="muted">هنوز فعالیتی ثبت نشده است.</p>'}
      </section>
    </div>`;
}

function rollRow(c, iso, s, locked) {
  const v = statusOf(c, iso, s.id);
  const meta = [s.father ? "فرزند " + s.father : "", s.reg ? "اساس: " + fa(s.reg) : ""].filter(Boolean).join(" · ");
  return `<article class="roll-row st-${v || "u"}">
    <div class="who"><span class="avatar">${initial(s.name)}</span><div><strong>${esc(s.name)}</strong><small>${esc(meta)}</small></div></div>
    <div class="status-group" role="group" aria-label="وضعیت ${esc(s.name)}">
      ${Object.keys(STATUS_LABEL).map(k => `<button type="button" class="${v === k ? "on-" + k : ""}" data-act="status" data-sid="${s.id}" data-v="${k}" aria-pressed="${v === k}" ${locked ? "disabled" : ""}>${STATUS_LABEL[k]}</button>`).join("")}
    </div>
  </article>`;
}
function rollList() {
  const c = activeClass();
  if (!c) return "";
  const iso = S.date, locked = dateLocked(iso);
  if (!c.students.length) {
    const mg = canManageStudents(c.id);
    return emptyState("این صنف شاگرد ندارد", mg ? (isAdmin() ? "از بخش صنف‌ها و شاگردان، شاگرد اضافه کنید." : "از بخش شاگردان، شاگرد اضافه کنید.") : "مدیر باید فهرست شاگردان را تکمیل کند.",
      mg ? '<button class="btn primary" data-view="classes">افزودن شاگرد</button>' : "");
  }
  const q = S.roll.q.trim().toLowerCase();
  const list = c.students.filter(s => {
    const v = statusOf(c, iso, s.id), f = S.roll.filter;
    if (f === "u" && v) return false;
    if (f !== "all" && f !== "u" && v !== f) return false;
    if (q && !(s.name + " " + s.father + " " + s.reg).toLowerCase().includes(q)) return false;
    return true;
  });
  return list.length ? list.map(s => rollRow(c, iso, s, locked)).join("") : emptyState("موردی پیدا نشد", "با این فیلتر یا جستجو شاگردی پیدا نشد.");
}
function vRoll() {
  const c = activeClass();
  if (!c) return noClassState();
  const iso = S.date, locked = dateLocked(iso), st = dayStats(c, iso);
  const filters = [["all", "همه", st.total], ["u", "ثبت‌نشده", st.u], ["p", "حاضر", st.p], ["a", "غایب", st.a], ["e", "رخصت", st.e]];
  return `
    <div class="toolbar">${dateNav(iso)}
      <div class="row-gap roll-actions">
        <button class="btn" data-act="mark-all" ${locked || !st.u ? "disabled" : ""}>${ic("check", 15)} حاضر کردن بقیه</button>
      </div>
    </div>
    ${locked ? `<div class="notice">${ic("lock", 16)} ثبت این تاریخ فقط برای امروز مجاز است.</div>` : ""}
    <section class="roll-card">
      <div class="roll-top">
        <div><h2>${esc(c.name)}</h2><p>${esc(c.teacher || "مدرس ثبت نشده")}${c.time ? " · " + esc(fa(c.time)) : ""}${c.subject ? " · " + esc(c.subject) : ""}</p></div>
        <div class="roll-count"><b>${fa(st.marked)}</b><span>از ${fa(st.total)}</span></div>
      </div>
      ${segBar(st)}
      <div class="legend">${legend(st)}</div>
    </section>
    <div class="toolbar sticky-tools">
      <div class="search"><span>${ic("search", 16)}</span><input class="input" type="search" data-search placeholder="جستجوی نام یا شماره اساس" value="${esc(S.roll.q)}" aria-label="جستجوی شاگرد"></div>
      <div class="filters">${filters.map(([k, l, n]) => `<button type="button" class="chip-btn${S.roll.filter === k ? " on" : ""}" data-act="filter" data-f="${k}">${l}<b>${fa(n)}</b></button>`).join("")}</div>
    </div>
    <div id="rollList" class="roll-list">${rollList()}</div>`;
}

function vMonthly() {
  const c = activeClass();
  if (!c) return noClassState();
  const { jy, jm } = S.month, days = monthDays(jy, jm);
  const totals = monthTotals([c], jy, jm);
  const head = days.map(d => `<th class="${d.iso === S.today ? "today" : ""}">${fa(d.jd)}</th>`).join("");
  const rows = c.students.map((s, i) => {
    const m = monthStats(c, jy, jm, s.id);
    const cells = days.map(d => {
      if (d.iso > S.today) return "<td></td>";
      const v = statusOf(c, d.iso, s.id);
      return `<td><span class="cell ${v ? "c-" + v : "c-u"}" title="${v ? STATUS_LABEL[v] : "ثبت‌نشده"}">${v ? STATUS_SYM[v] : "·"}</span></td>`;
    }).join("");
    return `<tr><th class="name">${fa(i + 1)}. ${esc(s.name)}</th>${cells}<td>${fa(m.p)}</td><td>${fa(m.a)}</td><td>${fa(m.e)}</td><td><b>${pct(m.rate)}</b></td></tr>`;
  }).join("");
  return `
    <div class="toolbar">
      <div class="monthnav">
        <button class="ibtn" data-act="month-prev" aria-label="ماه قبل">${ic("chevR", 18)}</button>
        <strong>${J_MONTHS[jm - 1]} ${fa(jy)}</strong>
        <button class="ibtn" data-act="month-next" aria-label="ماه بعد">${ic("chevL", 18)}</button>
      </div>
      <div class="row-gap export-actions">
        ${canExport() ? `<button class="btn primary" data-act="pdf-fa">${ic("file", 16)} PDF رسمی (فارسی)</button><button class="btn primary" data-act="pdf-ar">${ic("file", 16)} PDF (كشف الحضور)</button><button class="btn" data-act="csv">${ic("down", 16)} CSV</button>` : '<span class="tag">خروجی برای این حساب بسته است</span>'}
      </div>
    </div>
    <section class="kpis">
      ${kpi("حاضر", fa(totals.p))}
      ${kpi("غایب", fa(totals.a))}
      ${kpi("رخصت", fa(totals.e))}
      ${kpi("نرخ حضور ماه", pct(totals.rate))}
    </section>
    <section class="card">
      <div class="month-head"><div><strong>${esc(S.data.inst.name)}</strong><span>${esc(c.name)} · مدرس: ${esc(c.teacher || "—")} · ${J_MONTHS[jm - 1]} ${fa(jy)}</span></div></div>
      ${c.students.length ? `<div class="matrix-wrap"><table class="matrix">
        <thead><tr><th class="name">نام شاگرد</th>${head}<th title="حاضر">ح</th><th title="غایب">غ</th><th title="رخصت">ر</th><th>نرخ</th></tr></thead>
        <tbody>${rows}</tbody></table></div>
        <p class="legend-note">ح: حاضر · غ: غایب · ر: رخصت · ·: ثبت‌نشده</p>`
        : emptyState("این صنف شاگرد ندارد", "از بخش صنف‌ها و شاگردان، شاگرد اضافه کنید.")}
    </section>`;
}

function vClasses() {
  const admin = isAdmin();
  if (admin && S.teachers === null) loadTeachers(); /* needed for the access section in class settings */
  const c = managedClass();
  const list = manageableClasses().map(x => `<button type="button" class="pick${c && x.id === c.id ? " active" : ""}" data-act="pick-class" data-cid="${x.id}"><strong>${esc(x.name)}</strong><small>${esc(x.teacher || "بدون مدرس")} · ${fa(x.students.length)} شاگرد</small></button>`).join("");
  const side = `<section class="card">
    <div class="card-h"><h2>صنف‌ها</h2>${admin ? `<button class="btn sm primary" data-act="new-class">${ic("plus", 15)} صنف</button>` : ""}</div>
    ${list || '<p class="muted">هنوز صنفی نیست.</p>'}
  </section>`;
  if (!c) return `<div class="split">${side}${noClassState()}</div>`;
  const rows = c.students.map((s, i) => `<tr>
    <td data-label="ردیف" class="n">${fa(i + 1)}</td>
    <td data-label="نام و تخلص" class="nm"><strong>${esc(s.name)}</strong></td>
    <td data-label="نام پدر">${esc(s.father) || "—"}</td>
    <td data-label="شماره اساس">${esc(fa(s.reg)) || "—"}</td>
    <td data-label="شماره تماس" dir="ltr" class="ph">${esc(fa(s.phone)) || "—"}</td>
    <td class="act">
      <button class="ibtn sm" data-act="edit-student" data-sid="${s.id}" aria-label="ویرایش ${esc(s.name)}">${ic("edit", 15)}</button>
      ${admin ? `<button class="ibtn sm danger" data-act="del-student" data-sid="${s.id}" aria-label="حذف ${esc(s.name)}">${ic("trash", 15)}</button>` : ""}
    </td></tr>`).join("");
  return `<div class="split">${side}
    <div>
      <section class="card">
        <div class="card-h">
          <div><h2>${esc(c.name)}</h2><p class="muted small">${esc(c.teacher || "مدرس ثبت نشده")} · ${esc(c.time || "زمان درس ثبت نشده")}${c.subject ? " · " + esc(c.subject) : ""}</p></div>
          ${admin ? `<div class="row-gap"><button class="btn sm ghost" data-act="edit-class">${ic("gear", 15)} تنظیمات صنف</button><button class="btn sm danger" data-act="del-class">${ic("trash", 15)} حذف صنف</button></div>` : ""}
        </div>
        <div class="card-h">
          <h3 class="sub-h">فهرست شاگردان (${fa(c.students.length)})</h3>
          <div class="row-gap"><button class="btn sm ghost" data-act="bulk-add">${ic("up", 15)} افزودن گروهی</button><button class="btn sm primary" data-act="new-student">${ic("plus", 15)} شاگرد جدید</button></div>
        </div>
        ${c.students.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>ردیف</th><th>نام و تخلص</th><th>نام پدر</th><th>شماره اساس</th><th>شماره تماس</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
          : emptyState("شاگردی ثبت نشده", "اولین شاگرد این صنف را اضافه کنید.")}
      </section>
    </div></div>`;
}

function vTeachers() {
  if (S.teachers === null) { loadTeachers(); return '<div class="card center muted">در حال بارگذاری مدرسان…</div>'; }
  const cls = S.data.classes, active = S.teachers.filter(t => t.active !== false).length;
  const cards = S.teachers.map(t => {
    const names = (t.classIds || []).map(id => cls.find(c => c.id === id)?.name).filter(Boolean);
    const off = t.active === false;
    const stuNames = (t.studentClassIds || []).filter(id => (t.classIds || []).includes(id)).map(id => cls.find(c => c.id === id)?.name).filter(Boolean);
    return `<article class="tcard${off ? " off" : ""}">
      <header><span class="avatar">${initial(t.name)}</span><div><strong>${esc(t.name)}</strong><small dir="ltr">${esc(t.email)}</small></div><span class="tag ${off ? "bad" : "ok"}">${off ? "غیرفعال" : "فعال"}</span></header>
      <div class="chips">${names.length ? names.map(n => `<span class="chip">${esc(n)}</span>`).join("") : '<span class="muted">بدون صنف</span>'}</div>
      <div class="chips">
        <span class="chip">${t.canExport !== false ? "خروجی: مجاز" : "خروجی: بسته"}</span>
        ${t.onlyToday ? '<span class="chip">فقط امروز</span>' : ""}
        <span class="chip">${stuNames.length ? "شاگردان: " + esc(stuNames.join("، ")) : "شاگردان: بسته"}</span>
      </div>
      <footer>
        <button class="btn sm ghost" data-act="edit-teacher" data-tid="${t.id}">${ic("edit", 14)} ویرایش</button>
        <button class="btn sm ghost" data-act="reset-pw" data-email="${esc(t.email)}">${ic("key", 14)} تغییر رمز</button>
        <button class="btn sm ${off ? "" : "danger"}" data-act="toggle-teacher" data-tid="${t.id}">${off ? "فعال‌سازی" : "غیرفعال کردن"}</button>
      </footer>
    </article>`;
  }).join("");
  return `
    <div class="toolbar">
      <div class="row-gap"><span class="tag">کل: ${fa(S.teachers.length)}</span><span class="tag ok">فعال: ${fa(active)}</span></div>
      <button class="btn primary" data-act="new-teacher">${ic("plus", 16)} مدرس جدید</button>
    </div>
    ${S.teachers.length ? `<div class="teacher-grid">${cards}</div>`
      : emptyState("هنوز مدرسی ثبت نشده", "برای هر مدرس یک حساب جدا با صنف‌های مشخص بسازید.", '<button class="btn primary" data-act="new-teacher">ساخت اولین حساب</button>')}`;
}

function monthOptions(h, pickLast) {
  const [fy, fm] = isoToJ(h.first), [ly, lm] = isoToJ(h.last);
  const opts = [];
  for (let t = fy * 12 + fm - 1; t <= ly * 12 + lm - 1; t++) {
    const jy = Math.floor(t / 12), jm = (t % 12) + 1;
    opts.push(`<option value="${jy}-${jm}"${t === (pickLast ? ly * 12 + lm - 1 : fy * 12 + fm - 1) ? " selected" : ""}>${J_MONTHS[jm - 1]} ${fa(jy)}</option>`);
  }
  return opts.join("");
}
function vSettings() {
  const h = historyInfo(S.data);
  const range = h.first
    ? `<div class="range-box">
        <div><span>اولین روز ثبت</span><b>${esc(fmtJ(h.first))}</b></div>
        <div class="arrow">${ic("chevL", 18)}</div>
        <div><span>آخرین روز ثبت</span><b>${esc(fmtJ(h.last))}</b></div>
      </div>
      <p class="muted small">${fa(h.days)} روز · ${fa(h.records)} ثبت حاضری · ${fa(h.classes)} صنف · ${fa(h.students)} شاگرد</p>`
    : '<p class="muted">هنوز حاضری ثبت نشده است. پشتیبان فقط صنف‌ها و شاگردان را شامل می‌شود.</p>';
  return `
    <div class="split">
      <section class="card">
        <h2>مشخصات</h2>
        <form id="instForm" class="form">
          ${fld("نام", "instName", S.data.inst.name)}
          ${fld("توضیح کوتاه", "instSub", S.data.inst.sub)}
          <div><button class="btn primary" type="submit">ذخیره تنظیمات</button></div>
        </form>
      </section>
      <section class="card">
        <h2>پشتیبان و بازیابی</h2>
        ${range}
        <p class="muted small">پشتیبان کامل همهٔ صنف‌ها، شاگردان و سوابق حاضری را از اولین روز ثبت تا آخرین روز در یک فایل نگه می‌دارد.</p>
        <div class="row-gap"><button class="btn primary" data-act="backup">${ic("down", 16)} دانلود پشتیبان کامل</button><button class="btn" data-act="restore">${ic("up", 16)} بازیابی از فایل</button></div>
        <hr class="sep">
        <h3 class="sub-h">خروجی CSV سوابق حاضری</h3>
        ${h.first ? `<div class="range-pick">
          <label class="field"><span>از ماه</span><select class="input" id="csvFrom">${monthOptions(h, false)}</select></label>
          <label class="field"><span>تا ماه</span><select class="input" id="csvTo">${monthOptions(h, true)}</select></label>
          <button class="btn" data-act="csv-all">${ic("down", 16)} دانلود CSV</button>
        </div>` : '<p class="muted small">پس از ثبت اولین حاضری فعال می‌شود.</p>'}
      </section>
    </div>`;
}

const VIEWS = { dashboard: vDashboard, roll: vRoll, monthly: vMonthly, classes: vClasses, teachers: vTeachers, settings: vSettings };

function render() {
  const nav = navItems();
  if (!nav.includes(S.view)) S.view = nav[0];
  const cur = navMeta(S.view);
  const onStudents = S.view === "classes";
  const cl = onStudents ? manageableClasses() : allowedClasses(), ac = onStudents ? managedClass() : activeClass();
  $("#instName").textContent = S.data.inst.name;
  $("#instSub").textContent = S.data.inst.sub;
  $("#pageTitle").textContent = cur.title;
  $("#pageSub").textContent = cur.sub;
  $("#meAv").textContent = initial(S.profile?.name || "م");
  $("#meName").textContent = S.profile?.name || "کاربر";
  $("#meRole").textContent = isAdmin() ? "مدیر" : "مدرس";
  $("#nav").innerHTML = nav.map(id => navBtn(id, false)).join("");
  $("#bnav").innerHTML = nav.map(id => navBtn(id, true)).join("");
  const pick = $("#classPick");
  pick.innerHTML = cl.map(c => `<option value="${c.id}"${ac && c.id === ac.id ? " selected" : ""}>${esc(c.name)}</option>`).join("");
  pick.hidden = !cl.length || !["roll", "monthly", "classes"].includes(S.view);
  $("#main").innerHTML = VIEWS[S.view]();
  chartData = S.view === "dashboard" ? chartData : null;
  fitCharts();
  renderSync();
}

/* ---------- attendance actions ---------- */
function setStatusAct(sid, v) {
  const c = activeClass();
  if (!c || dateLocked(S.date)) return;
  const cur = statusOf(c, S.date, sid);
  const next = cur === v ? "" : v;
  setStatus(c, S.date, sid, next);
  markDirty({ cls: c.id });
  render();
}
function markAllPresent() {
  const c = activeClass();
  if (!c || dateLocked(S.date)) return;
  let n = 0;
  c.students.forEach(s => {
    if (!statusOf(c, S.date, s.id)) {
      setStatus(c, S.date, s.id, "p");
      n++;
    }
  });
  if (!n) { toast("همه شاگردان وضعیت دارند."); return; }
  addAudit("حاضری گروهی", `${c.name} · ${fmtDateShort(S.date)} · ${fa(n)} نفر`);
  markDirty({ cls: c.id });
  render();
  toast(`${fa(n)} شاگرد حاضر ثبت شد.`, "ok");
}
async function copyText(text, okMsg) {
  try { await navigator.clipboard.writeText(text); toast(okMsg, "ok"); }
  catch (e) { toast("کپی انجام نشد؛ متن را دستی انتخاب کنید.", "bad"); }
}

/* ---------- classes and students ---------- */
/* which teachers may open this class, and which of them may add and edit its students */
function accessSection(c) {
  const ts = (S.teachers || []).filter(t => t.active !== false);
  if (!ts.length) return `<div class="field"><span>دسترسی مدرسان</span><p class="muted small">هنوز مدرسی ثبت نشده است. از بخش «مدرسان» حساب مدرس بسازید، بعد از همین‌جا به این صنف دسترسی بدهید.</p></div>`;
  return `<div class="field"><span>دسترسی مدرسان به این صنف</span><div class="acc-list">${ts.map(t => {
    const has = !!c && (t.classIds || []).includes(c.id), stu = has && (t.studentClassIds || []).includes(c.id);
    return `<div class="acc-row">
      <div class="acc-who"><span class="avatar sm">${initial(t.name)}</span><strong>${esc(t.name)}</strong></div>
      <div class="chips">
        <label class="chip"><input type="checkbox" name="acc" value="${t.id}"${has ? " checked" : ""}> دسترسی به حاضری</label>
        <label class="chip"><input type="checkbox" name="stu" value="${t.id}"${stu ? " checked" : ""}${has ? "" : " disabled"}> افزودن و ویرایش شاگردان</label>
      </div></div>`;
  }).join("")}</div></div>`;
}
async function applyAccess(cid, acc, stu) {
  const jobs = [];
  (S.teachers || []).filter(t => t.active !== false).forEach(t => {
    const ids = new Set(t.classIds || []), sids = new Set(t.studentClassIds || []);
    const wasA = ids.has(cid), wasS = sids.has(cid);
    const nowA = acc.has(t.id), nowS = nowA && stu.has(t.id);
    if (wasA === nowA && wasS === nowS) return;
    nowA ? ids.add(cid) : ids.delete(cid);
    nowS ? sids.add(cid) : sids.delete(cid);
    const patch = { classIds: [...ids], studentClassIds: [...sids] };
    jobs.push(saveTeacher(t.id, patch).then(() => Object.assign(t, patch)));
  });
  if (!jobs.length) return;
  try { await Promise.all(jobs); toast("دسترسی مدرسان ذخیره شد.", "ok"); }
  catch (e) { toast(errMsg(e), "bad"); }
  render();
}
async function classForm(c) {
  if (!isAdmin()) return;
  if (S.teachers === null) await loadTeachers();
  const isNew = !c;
  const body = fld("نام صنف *", "name", c?.name, "مثلاً: صنف دهم الف") + fld("نام مدرس", "teacher", c?.teacher) + fld("زمان درس", "time", c?.time, "۸:۰۰ تا ۹:۳۰") + fld("مضمون", "subject", c?.subject) + accessSection(c);
  const form = openModal(isNew ? "صنف جدید" : "تنظیمات صنف", body, {
    wide: true,
    onSave: f => {
      const fd = new FormData(f), acc = new Set(fd.getAll("acc")), stu = new Set(fd.getAll("stu"));
      const v = fields(f);
      if (!v.name) { toast("نام صنف را وارد کنید.", "bad"); return false; }
      if (isNew) {
        const nc = { ...newClass(v.name), teacher: v.teacher || "", time: v.time || "", subject: v.subject || "" };
        S.data.classes.push(nc);
        S.data.activeId = nc.id;
        S.view = "classes";
        addAudit("ایجاد صنف", nc.name);
        markDirty({ cls: nc.id, meta: true });
        toast("صنف ساخته شد.", "ok");
        applyAccess(nc.id, acc, stu);
      } else {
        Object.assign(c, { name: v.name, teacher: v.teacher || "", time: v.time || "", subject: v.subject || "" });
        addAudit("ویرایش صنف", c.name);
        markDirty({ cls: c.id, meta: true });
        toast("صنف ویرایش شد.", "ok");
        applyAccess(c.id, acc, stu);
      }
      render();
      return true;
    }
  });
  /* "add and edit students" needs access to the class first */
  form.addEventListener("change", e => {
    const t = e.target;
    if (t.name !== "acc") return;
    const s = form.querySelector(`input[name="stu"][value="${t.value}"]`);
    if (s) { s.disabled = !t.checked; if (!t.checked) s.checked = false; }
  });
}
function deleteClass() {
  if (!isAdmin()) return;
  const c = activeClass();
  if (!c) return;
  confirmBox("حذف صنف", `صنف «${c.name}» با همه شاگردان و سوابق حاضری حذف شود؟`, "حذف کامل", () => {
    S.data.classes = S.data.classes.filter(x => x.id !== c.id);
    S.data.activeId = S.data.classes[0]?.id || null;
    addAudit("حذف صنف", c.name);
    markDirty({ meta: true });
    render();
    toast("صنف حذف شد.", "ok");
  }, true);
}
function studentForm(s) {
  const c = managedClass();
  if (!c || !canManageStudents(c.id)) return;
  const isNew = !s;
  const dests = manageableClasses();
  const moveTo = dests.length > 1
    ? `<label class="field"><span>صنف</span><select class="input" name="cls">${dests.map(x => `<option value="${x.id}"${x.id === c.id ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` : "";
  openModal(isNew ? "شاگرد جدید" : "ویرایش شاگرد",
    fld("نام و تخلص *", "name", s?.name) + fld("نام پدر", "father", s?.father) +
    `<div class="two">${fld("شماره اساس", "reg", s?.reg)}${fld("نمبر امتحان", "ex", s?.ex)}</div>` +
    fld("شماره تماس ولی", "phone", s?.phone, "0700123456") + fld("یادداشت", "note", s?.note) + moveTo,
    {
      onSave: f => {
        const v = fields(f);
        if (!v.name) { toast("نام شاگرد را وارد کنید.", "bad"); return false; }
        const dest = dests.find(x => x.id === (v.cls || c.id)) || c;
        const rec = { id: s?.id || uid(), name: v.name, father: v.father || "", reg: v.reg || "", ex: v.ex || "", phone: v.phone || "", note: v.note || "" };
        if (!isNew && dest.id === c.id) Object.assign(s, rec);
        else {
          if (!isNew) c.students = c.students.filter(x => x.id !== s.id);
          dest.students.push(rec);
          if (dest.id !== c.id) markDirty({ cls: dest.id, meta: true });
        }
        addAudit(isNew ? "افزودن شاگرد" : "ویرایش شاگرد", rec.name);
        markDirty({ cls: c.id, meta: true });
        render();
        toast(isNew ? "شاگرد اضافه شد." : "اطلاعات ذخیره شد.", "ok");
        return true;
      }
    });
}
function bulkForm() {
  const c = managedClass();
  if (!c || !canManageStudents(c.id)) return;
  openModal("افزودن گروهی شاگردان",
    `<p class="muted small">هر شاگرد در یک سطر: نام، نام پدر، شماره اساس، شماره تماس (با ویرگول جدا کنید).</p>
     <label class="field"><span>فهرست</span><textarea class="input area" name="list" rows="8" placeholder="احمد کریمی, محمود, 101, 0700123456"></textarea></label>`,
    {
      saveText: "افزودن", onSave: f => {
        const lines = fv(f, "list").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (!lines.length) { toast("فهرست خالی است.", "bad"); return false; }
        let added = 0;
        lines.forEach(l => {
          const p = l.split(/[,،\t]/).map(x => x.trim());
          if (p[0]) { c.students.push({ id: uid(), name: p[0], father: p[1] || "", reg: p[2] || "", ex: "", phone: p[3] || "", note: "" }); added++; }
        });
        addAudit("افزودن گروهی", `${fa(added)} شاگرد به ${c.name}`);
        markDirty({ cls: c.id, meta: true });
        render();
        toast(`${fa(added)} شاگرد افزوده شد.`, "ok");
        return true;
      }
    });
}
function deleteStudent(sid) {
  if (!isAdmin()) return;
  const c = activeClass();
  const s = c?.students.find(x => x.id === sid);
  if (!s) return;
  confirmBox("حذف شاگرد", `«${s.name}» از فهرست حذف شود؟ سوابق حاضری قبلی حفظ می‌شود.`, "حذف", () => {
    c.students = c.students.filter(x => x.id !== sid);
    addAudit("حذف شاگرد", s.name);
    markDirty({ cls: c.id, meta: true });
    render();
    toast("شاگرد حذف شد.", "ok");
  }, true);
}

/* ---------- teachers ---------- */
let teachersLoad = null;
function loadTeachers() {
  if (teachersLoad) return teachersLoad;
  teachersLoad = (async () => {
    try { S.teachers = await fetchTeachers(); }
    catch (e) { console.error(e); S.teachers = []; toast("بارگذاری مدرسان انجام نشد.", "bad"); }
    finally { teachersLoad = null; render(); }
  })();
  return teachersLoad;
}
function teacherForm(t) {
  const isNew = !t, classes = S.data.classes;
  const sel = new Set(t ? t.classIds || [] : classes.map(c => c.id)), ssel = new Set(t ? t.studentClassIds || [] : []);
  const classRows = classes.map(c => {
    const has = sel.has(c.id), stu = has && ssel.has(c.id);
    return `<div class="acc-row">
      <div class="acc-who"><strong>${esc(c.name)}</strong></div>
      <div class="chips">
        <label class="chip"><input type="checkbox" name="classIds" value="${c.id}"${has ? " checked" : ""}> دسترسی به حاضری</label>
        <label class="chip"><input type="checkbox" name="studentIds" value="${c.id}"${stu ? " checked" : ""}${has ? "" : " disabled"}> افزودن و ویرایش شاگردان</label>
      </div></div>`;
  }).join("");
  const body = fld("نام مدرس *", "name", t?.name) + fld("شماره تماس", "phone", t?.phone) +
    (isNew
      ? fld("ایمیل ورود *", "email", "", "teacher@example.com", "email") +
        `<div class="field"><span>رمز عبور اولیه (حداقل ۶ حرف)</span><div class="row-gap"><input class="input ltr" name="password" value="${genPassword()}" autocomplete="off"><button type="button" class="btn sm ghost" data-act="gen-pw">تولید</button></div></div>`
      : `<p class="muted small" dir="ltr">ایمیل: ${esc(t.email)}</p>`) +
    `<div class="field"><span>صنف‌های مجاز</span>${classes.length ? `<div class="acc-list">${classRows}</div><p class="muted small">همین دسترسی را از «صنف‌ها و شاگردان ← تنظیمات صنف» هم می‌توان داد.</p>` : '<span class="muted">ابتدا یک صنف بسازید.</span>'}</div>
     <div class="field"><span>مجوزها</span><div class="chips">
       <label class="chip"><input type="checkbox" name="canExport"${!t || t.canExport !== false ? " checked" : ""}> خروجی PDF و CSV</label>
       <label class="chip"><input type="checkbox" name="onlyToday"${t?.onlyToday ? " checked" : ""}> فقط ثبت امروز</label>
     </div></div>`;
  const tform = openModal(isNew ? "حساب مدرس جدید" : "ویرایش مدرس", body, {
    wide: true, onSave: f => {
      const fd = new FormData(f);
      const name = String(fd.get("name") || "").trim();
      if (!name) { toast("نام مدرس را وارد کنید.", "bad"); return false; }
      const perms = { canExport: fd.has("canExport"), onlyToday: fd.has("onlyToday") };
      const classIds = fd.getAll("classIds"), studentClassIds = fd.getAll("studentIds").filter(id => classIds.includes(id));
      const phone = String(fd.get("phone") || "").trim();
      if (!isNew) {
        saveTeacher(t.id, { name, phone, classIds, studentClassIds, ...perms })
          .then(() => { Object.assign(t, { name, phone, classIds, studentClassIds, ...perms }); toast("تغییرات ذخیره شد.", "ok"); render(); })
          .catch(e => toast(errMsg(e), "bad"));
        return true;
      }
      const email = String(fd.get("email") || "").trim(), password = String(fd.get("password") || "").trim();
      if (!email || password.length < 6) { toast("ایمیل و رمز عبور (حداقل ۶ حرف) لازم است.", "bad"); return false; }
      createTeacher({ name, phone, email, password, classIds, studentClassIds, ...perms })
        .then(created => {
          S.teachers = [created, ...(S.teachers || [])];
          render();
          const text = `سامانه حاضری ${S.data.inst.name}\nمدرس محترم: ${name}\nایمیل: ${email}\nرمز عبور: ${password}`;
          openModal("حساب مدرس ساخته شد", `<p class="muted">این مشخصات را برای مدرس بفرستید و بعد از ورود، رمز را تغییر دهد.</p><textarea class="input area" rows="5" readonly>${esc(text)}</textarea>`, {});
          const btn = document.createElement("button");
          btn.type = "button"; btn.className = "btn primary"; btn.textContent = "کپی مشخصات";
          btn.addEventListener("click", () => copyText(text, "مشخصات کپی شد."));
          $("#modalRoot .modal-foot").prepend(btn);
        })
        .catch(e => toast(errMsg(e), "bad"));
      return true;
    }
  });
  /* "add and edit students" needs access to the class first */
  tform.addEventListener("change", e => {
    const t = e.target;
    if (t.name !== "classIds") return;
    const s = tform.querySelector(`input[name="studentIds"][value="${CSS.escape(t.value)}"]`);
    if (s) { s.disabled = !t.checked; if (!t.checked) s.checked = false; }
  });
}
async function toggleTeacher(id) {
  const t = S.teachers.find(x => x.id === id);
  if (!t) return;
  const next = t.active === false;
  try { await saveTeacher(id, { active: next }); t.active = next; toast(next ? "حساب فعال شد." : "حساب غیرفعال شد.", "ok"); render(); }
  catch (e) { toast(errMsg(e), "bad"); }
}

/* ---------- settings, backup ---------- */
function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type })); // text or bytes
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 800);
}
function exportCsv() {
  const c = activeClass();
  if (!c) return;
  if (!canExport()) { toast("خروجی برای این حساب بسته است.", "bad"); return; }
  const { jy, jm } = S.month, days = monthDays(jy, jm);
  const rows = [["ردیف", "نام", "نام پدر", "شماره اساس", ...days.map(d => d.jd), "حاضر", "غایب", "رخصت", "نرخ %"]];
  c.students.forEach((s, i) => {
    const m = monthStats(c, jy, jm, s.id);
    const cells = days.map(d => (d.iso > S.today ? "" : (statusOf(c, d.iso, s.id) ? STATUS_SYM[statusOf(c, d.iso, s.id)] : "-")));
    rows.push([i + 1, s.name, s.father, s.reg, ...cells, m.p, m.a, m.e, m.rate == null ? "" : Math.round(m.rate)]);
  });
  const csv = "\uFEFF" + rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  download(`hazeri-${c.name}-${jy}-${pad2(jm)}.csv`, csv, "text/csv;charset=utf-8");
}
/* ---------- official PDF (Persian and Arabic) ---------- */
let pdfLoading = null, pdfBusy = false;
function loadPdfEngine() {
  if (window.PPF && typeof makeMonthlyPdf === "function") return Promise.resolve();
  if (pdfLoading) return pdfLoading;
  const load = src => new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src; s.onload = ok; s.onerror = () => fail(new Error("load " + src));
    document.head.appendChild(s);
  });
  pdfLoading = load("pdf-data.js").then(() => load("pdf.js")).catch(e => { pdfLoading = null; throw e; });
  return pdfLoading;
}
async function exportPdf(lang) {
  const c = activeClass();
  if (!c) return;
  if (!canExport()) { toast("خروجی برای این حساب بسته است.", "bad"); return; }
  if (pdfBusy) return;
  pdfBusy = true;
  // the official sheet is a single A4 page; beyond this many rows it gets hard to read
  toast(c.students.length > 45 ? "این صنف شاگردان زیادی دارد؛ ردیف‌های PDF فشرده می‌شود. در حال ساخت…" : "در حال ساخت PDF…");
  try {
    await loadPdfEngine();
    const { jy, jm } = S.month;
    const bytes = await makeMonthlyPdf(c, jy, jm, lang, S.data.inst);
    download(`hazeri-${c.name}-${jy}-${pad2(jm)}.pdf`, bytes, "application/pdf");
    toast(`گزارش PDF ماه ${J_MONTHS[jm - 1]} آماده و دانلود شد.`, "ok");
  } catch (e) {
    console.error(e);
    toast("ساخت PDF انجام نشد؛ اتصال اینترنت را بررسی کنید و دوباره امتحان کنید.", "bad");
  } finally { pdfBusy = false; }
}
function downloadBackup() {
  const h = historyInfo(S.data), t = todayISO();
  download(`hazeri-backup-${h.first || t}_to_${h.last || t}.json`, JSON.stringify(buildBackup(S.data), null, 2), "application/json;charset=utf-8");
}
/* every recorded mark between two months (inclusive), one row per student and day */
function exportAllCsv() {
  const h = historyInfo(S.data);
  if (!h.first) { toast("هنوز حاضری ثبت نشده است.", "bad"); return; }
  const [fy, fm] = $("#csvFrom").value.split("-").map(Number), [ty, tm] = $("#csvTo").value.split("-").map(Number);
  const from = jToISO(fy, fm, 1), to = jToISO(ty, tm, jMonthLen(ty, tm));
  if (from > to) { toast("ماه شروع باید پیش از ماه پایان باشد.", "bad"); return; }
  const jstr = iso => { const [y, m, d] = isoToJ(iso); return `${y}/${pad2(m)}/${pad2(d)}`; };
  const rows = [["صنف", "نام شاگرد", "نام پدر", "شماره اساس", "تاریخ شمسی", "تاریخ میلادی", "روز", "وضعیت"]];
  S.data.classes.forEach(c => {
    const known = new Map(c.students.map(s => [s.id, s]));
    Object.keys(c.att).filter(iso => iso >= from && iso <= to).sort().forEach(iso => {
      const day = c.att[iso], ids = Object.keys(day);
      const order = c.students.map(s => s.id).filter(id => day[id]).concat(ids.filter(id => !known.has(id)));
      order.forEach(id => {
        const s = known.get(id);
        rows.push([c.name, s ? s.name : "(شاگرد حذف‌شده)", s ? s.father : "", s ? s.reg : "", jstr(iso), iso, J_DAYS[(gDow(iso) + 1) % 7], STATUS_LABEL[day[id]] || ""]);
      });
    });
  });
  if (rows.length === 1) { toast("در این بازه حاضری ثبت نشده است.", "bad"); return; }
  const csv = "\uFEFF" + rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  download(`hazeri-attendance-${from}_to_${to}.csv`, csv, "text/csv;charset=utf-8");
  toast(`${fa(rows.length - 1)} ردیف حاضری دانلود شد.`, "ok");
}
function applyRestore(next, mode) {
  const before = S.data.classes.length;
  S.data = mode === "merge" ? mergeData(S.data, next) : next;
  if (!S.data.classes.some(c => c.id === S.data.activeId)) S.data.activeId = S.data.classes[0]?.id || null;
  const h = historyInfo(S.data);
  addAudit("بازیابی پشتیبان", `${mode === "merge" ? "ادغام" : "جایگزینی"} · ${fa(S.data.classes.length)} صنف · ${fa(h.records)} ثبت`);
  // every class is written, so the cloud copy of these classes is not merged back over the restored one
  S.data.classes.forEach(c => S.dirtyClasses.add(c.id));
  markDirty({ meta: true });
  render();
  toast(mode === "merge" ? "اطلاعات فایل با اطلاعات فعلی ادغام شد." : "اطلاعات بازیابی شد.", "ok");
}
function restorePreview(next, fileName, exportedAt) {
  const cur = historyInfo(S.data), inc = historyInfo(next);
  const line = h => h.first
    ? `از ${esc(fmtJ(h.first))} تا ${esc(fmtJ(h.last))} · ${fa(h.days)} روز · ${fa(h.records)} ثبت`
    : "بدون سابقهٔ حاضری";
  const box = (title, h) => `<div class="rv-box"><strong>${title}</strong><span>${line(h)}</span><small>${fa(h.classes)} صنف · ${fa(h.students)} شاگرد</small></div>`;
  const curIds = new Set(next.classes.map(c => c.id));
  const idNote = S.data.classes.length && S.data.classes.some(c => !curIds.has(c.id))
    ? '<p class="notice warn-n">صنف‌های فعلی که در فایل نیستند، در حالت جایگزینی حذف می‌شوند و دسترسی مدرسان به آن‌ها باید دوباره تنظیم شود.</p>' : "";
  const when = exportedAt ? ` · تهیه‌شده در ${esc(fmtJ(exportedAt.slice(0, 10)))}` : "";
  openModal("بازیابی پشتیبان", `
    <p class="muted small" dir="auto">${esc(fileName)}${when}</p>
    <div class="rv-grid">${box("داخل فایل", inc)}${box("اطلاعات فعلی", cur)}</div>
    <div class="field"><span>روش بازیابی</span>
      <label class="radio"><input type="radio" name="mode" value="replace" checked><div><b>جایگزینی کامل</b><small>اطلاعات فعلی با محتوای فایل عوض می‌شود.</small></div></label>
      <label class="radio"><input type="radio" name="mode" value="merge"><div><b>ادغام</b><small>اطلاعات فعلی می‌ماند و صنف‌ها، شاگردان و روزهای فایل به آن افزوده می‌شود؛ اگر برای یک شاگرد و روز در هر دو ثبت باشد، فایل ملاک است.</small></div></label>
    </div>
    <label class="chip"><input type="checkbox" name="safety" checked> پیش از بازیابی، نسخهٔ پشتیبان اطلاعات فعلی هم دانلود شود</label>
    ${idNote}`, {
    saveText: "بازیابی", wide: true, onSave: f => {
      const mode = new FormData(f).get("mode") === "merge" ? "merge" : "replace";
      if (f.elements.namedItem("safety").checked && S.data.classes.length) downloadBackup();
      applyRestore(next, mode);
      return true;
    }
  });
}
function pickRestore() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "application/json,.json";
  input.addEventListener("change", () => {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let next, meta = null;
      try { next = parseBackup(reader.result); meta = JSON.parse(reader.result); }
      catch (e) { toast("فایل پشتیبان نامعتبر است.", "bad"); return; }
      if (!next.classes.length) { toast("این فایل هیچ صنفی ندارد و بازیابی نمی‌شود.", "bad"); return; }
      restorePreview(next, file.name, meta && meta.app === BACKUP_APP && typeof meta.exportedAt === "string" ? meta.exportedAt : "");
    };
    reader.onerror = () => toast("خواندن فایل ممکن نشد.", "bad");
    reader.readAsText(file);
  });
  input.click();
}

/* ---------- actions and events ---------- */
const ACT = {
  logout: () => {
    confirmBox("خروج از حساب", "آیا می‌خواهید خارج شوید؟", "خروج", async () => {
      if (S.timer) await flushCloud();
      S.fb.Au.signOut(S.fb.auth);
    });
  },
  theme: () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"),
  "sync-retry": () => { if (S.sync === "err") flushCloud(); },
  "day-prev": () => { S.date = stepISO(S.date, -1); render(); },
  "day-next": () => { if (S.date < S.today) { S.date = stepISO(S.date, 1); render(); } },
  "day-today": () => { S.date = S.today; render(); },
  "open-roll": el => { S.data.activeId = el.dataset.cid; S.view = "roll"; render(); },
  status: el => setStatusAct(el.dataset.sid, el.dataset.v),
  filter: el => { S.roll.filter = el.dataset.f; render(); },
  "mark-all": markAllPresent,
  "month-prev": () => { S.month = shiftMonth(S.month.jy, S.month.jm, -1); render(); },
  "month-next": () => { S.month = shiftMonth(S.month.jy, S.month.jm, 1); render(); },
  csv: exportCsv,
  "pdf-fa": () => exportPdf("fa"),
  "pdf-ar": () => exportPdf("ar"),
  "pick-class": el => { S.data.activeId = el.dataset.cid; render(); },
  "new-class": () => classForm(null),
  "edit-class": () => classForm(managedClass()),
  "del-class": deleteClass,
  "new-student": () => studentForm(null),
  "edit-student": el => studentForm(managedClass()?.students.find(x => x.id === el.dataset.sid)),
  "del-student": el => deleteStudent(el.dataset.sid),
  "bulk-add": bulkForm,
  "new-teacher": () => teacherForm(null),
  "edit-teacher": el => teacherForm(S.teachers?.find(x => x.id === el.dataset.tid)),
  "toggle-teacher": el => toggleTeacher(el.dataset.tid),
  "reset-pw": el => { sendReset(el.dataset.email).then(() => toast("لینک تغییر رمز به ایمیل مدرس ارسال شد.", "ok")).catch(e => toast(errMsg(e), "bad")); },
  "gen-pw": el => { el.closest("form").elements.namedItem("password").value = genPassword(); },
  backup: downloadBackup,
  "csv-all": exportAllCsv,
  restore: pickRestore
};

function bindEvents() {
  document.addEventListener("click", e => {
    const v = e.target.closest("[data-view]");
    if (v) { S.view = v.dataset.view; render(); window.scrollTo({ top: 0 }); return; }
    const a = e.target.closest("[data-act]");
    if (a && !a.disabled && ACT[a.dataset.act]) ACT[a.dataset.act](a);
  });
  document.addEventListener("change", e => {
    const t = e.target;
    if (t.id === "classPick") { S.data.activeId = t.value; render(); return; }
  });
  document.addEventListener("input", e => {
    const t = e.target;
    if (!t.hasAttribute("data-search")) return;
    S.roll.q = t.value;
    const list = $("#rollList");
    if (list) list.innerHTML = rollList();
  });
  document.addEventListener("submit", e => {
    if (e.target.id !== "instForm") return;
    e.preventDefault();
    const f = e.target;
    S.data.inst = { name: fv(f, "instName") || DEFAULT_INST.name, sub: fv(f, "instSub") };
    markDirty({ meta: true });
    render();
    toast("تنظیمات ذخیره شد.", "ok");
  });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !$("#modalRoot").hidden) closeModal();
  });
  window.addEventListener("pagehide", () => { if (S.timer) flushCloud(); });
  let rz = 0;
  window.addEventListener("resize", () => { clearTimeout(rz); rz = setTimeout(fitCharts, 120); });
  const top = $(".top");
  if (top && window.ResizeObserver) new ResizeObserver(() => document.documentElement.style.setProperty("--top-h", top.offsetHeight + "px")).observe(top);
}

/* ---------- startup and auth ---------- */
function applyTheme(t, save = true) {
  const dark = t === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  if (save) try { localStorage.setItem(THEME_KEY, dark ? "dark" : "light"); } catch (e) { /* optional */ }
  $("#themeBtn").innerHTML = ic(dark ? "sun" : "moon", 18);
}
function showAuth(msg = "") {
  $("#splash").hidden = true;
  $("#appView").hidden = true;
  $("#authView").hidden = false;
  $("#authErr").textContent = msg;
}
function showApp() {
  $("#splash").hidden = true;
  $("#authView").hidden = true;
  $("#appView").hidden = false;
}
function loadCache() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY + ":" + S.owner);
    return raw ? normalizeData(JSON.parse(raw)) : emptyData();
  } catch (e) { return emptyData(); }
}
async function onAuth(user) {
  if (S.unsub) { S.unsub(); S.unsub = null; }
  clearTimeout(S.timer);
  S.timer = null;
  S.ref = null;
  S.teachers = null;
  if (!user) {
    S.data = emptyData();
    S.profile = null;
    S.role = "";
    S.view = "dashboard";
    showAuth();
    return;
  }
  const r = await resolveProfile(user);
  if (r.blocked) { S.fb.Au.signOut(S.fb.auth); showAuth(r.blocked); return; }
  S.role = r.role;
  S.owner = r.owner;
  S.uid = user.uid;
  S.profile = r.profile;
  S.data = loadCache();
  S.view = S.role === "admin" ? "dashboard" : "roll";
  S.date = S.today = todayISO();
  { const [jy, jm] = isoToJ(S.date); S.month = { jy, jm }; }
  S.dirtyClasses = new Set();
  S.dirtyMeta = false;
  showApp();
  render();
  listenCloud(() => render());
}
async function boot() {
  bindEvents();
  $("#logoutBtn").innerHTML = ic("logout", 18);
  applyTheme(localStorage.getItem(THEME_KEY) || "light", false); /* day is the default; only the user's own choice is saved */
  $("#loginForm").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, btn = $("#loginBtn");
    const email = fv(f, "email"), password = f.elements.namedItem("password").value;
    $("#authErr").textContent = "";
    if (!email || !password) { $("#authErr").textContent = "ایمیل و رمز عبور را وارد کنید."; return; }
    btn.disabled = true;
    try { await S.fb.Au.signInWithEmailAndPassword(S.fb.auth, email, password); }
    catch (err) { $("#authErr").textContent = errMsg(err); }
    finally { btn.disabled = false; }
  });
  try { await loadFirebase(); }
  catch (err) {
    console.error(err);
    showAuth("اتصال به سرور برقرار نشد. اینترنت را بررسی کرده و صفحه را تازه کنید.");
    return;
  }
  S.fb.Au.onAuthStateChanged(S.fb.auth, onAuth);
}
boot();
