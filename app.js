/* ==========================================================================
   app.js: views, actions, modals and startup. Uses helpers from core.js.
   ========================================================================== */

const ICON = {
  undo: '<path d="M9 4L4 9l5 5M4 9h10a6 6 0 010 12h-3"/>',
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
// Font Awesome Free 5 Solid: user. Fonticons, Inc., CC BY 4.0. https://fontawesome.com/license/free
const personIcon = '<svg width="17" height="17" viewBox="0 0 448 512" aria-hidden="true"><path fill="currentColor" d="M224 256c70.7 0 128-57.3 128-128S294.7 0 224 0 96 57.3 96 128s57.3 128 128 128zm89.6 32h-16.7c-22.2 10.2-46.9 16-72.9 16s-50.6-5.8-72.9-16h-16.7C60.2 288 0 348.2 0 422.4V464c0 26.5 21.5 48 48 48h352c26.5 0 48-21.5 48-48v-41.6C448 348.2 387.8 288 313.6 288z"/></svg>';
const classPickerLabel = c => [c.name, fa(c.time), classModes[c.mode]].filter(Boolean).join("، ");
const fv = (form, name) => String(form.elements.namedItem(name)?.value ?? "").trim();
const fields = form => { const o = {}; new FormData(form).forEach((v, k) => { if (typeof v === "string") o[k] = v.trim(); }); return o; };
const fld = (label, name, value = "", hint = "", type = "text") =>
  `<label class="field"><span>${esc(label)}</span><input class="input${type === "email" || /phone|reg|ex/.test(name) ? " ltr" : ""}" type="${type}" name="${name}" value="${esc(value)}" placeholder="${esc(hint)}" autocomplete="off"></label>`;
const fmtJ = iso => { const [y, m, d] = isoToJ(iso); return `${fa(d)} ${J_MONTHS[m - 1]} ${fa(y)}`; };
const genPassword = () => { const c = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"; let s = ""; for (let i = 0; i < 10; i++) s += c[crypto.getRandomValues(new Uint32Array(1))[0] % c.length]; return s; };

const NAV = {
  dashboard: { label: "داشبورد", short: "داشبورد", title: "داشبورد", sub: "وضعیت حاضری امروز و هشدارها", icon: "home" },
  roll: { label: "حاضری روزانه", short: "حاضری", title: "حاضری روزانه", sub: "ثبت حضور و غیاب شاگردان", icon: "check" },
  monthly: { label: "گزارش ماهانه", short: "گزارش", title: "گزارش ماهانه", sub: "حاضری و گزارش ماهانهٔ صنف", icon: "chart" },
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
  const glyph = bottom ? `<span class="bnav-glyph">${ic(n.icon, 20)}</span>` : ic(n.icon, 18);
  return `<button type="button" class="${bottom ? "bnav-btn" : "nav-item"}${on ? " active" : ""}" data-view="${id}"${on ? ' aria-current="page"' : ""}>${glyph}<span>${esc(bottom ? n.short : n.label)}</span></button>`;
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
  const state=syncState();
  el.className="sync-pill"+(state==="err"?" err":state==="pending"?" saving":"");
  const label=({ok:"همگام با سرور",offline:"بدون اینترنت",pending:"ذخیره در دستگاه · در صف ارسال",err:"ثبت تأییدنشده · مشاهدهٔ جزئیات"})[state];
  el.querySelector(".sync-txt").textContent=label;
  el.setAttribute("aria-label", label);
  el.dataset.state=state;
}

/* ---------- modal ---------- */
let modalTrigger=null;
function closeModal() {
  const root=$("#modalRoot");
  root.hidden=true;
  root.replaceChildren();
  $("#appView").inert=false;
  $("#authView").inert=false;
  if(modalTrigger?.isConnected) modalTrigger.focus({preventScroll:true});
  modalTrigger=null;
}
function openModal(title, body, { saveText = "ذخیره", onSave = null, danger = false, wide = false } = {}) {
  const root = $("#modalRoot");
  if(root.hidden) modalTrigger=document.activeElement;
  $("#appView").inert=true;
  $("#authView").inert=true;
  root.innerHTML = `<div class="modal-back"><form class="modal${wide ? " wide" : ""}" role="dialog" aria-modal="true" aria-label="${esc(title)}" novalidate>
    <div class="modal-head"><h3>${esc(title)}</h3><button type="button" class="ibtn sm" data-close aria-label="بستن">${ic("x", 16)}</button></div>
    <div class="modal-body">${body}</div>
    <div class="modal-foot">${onSave ? `<button type="submit" class="btn ${danger ? "danger-solid" : "primary"}">${esc(saveText)}</button>` : ""}</div>
  </form></div>`;
  root.hidden = false;
  const form = root.querySelector("form");
  root.querySelector(".modal-back").addEventListener("click", e => {
    if (e.target.closest("[data-close]")) closeModal();
  });
  form.addEventListener("submit", e => { e.preventDefault(); if (!onSave) return;
    const submit=form.querySelector('[type="submit"]');
    if(submit.disabled) return;
    submit.disabled=true;
    Promise.resolve().then(()=>onSave(form)).then(result=>{
      if(result!==false && root.contains(form)) closeModal();
    }).catch(error=>toast(messageOf(error),"bad")).finally(()=>{submit.disabled=false;}); });
  setTimeout(() => { const f = form.querySelector("input:not([type=checkbox]),select,textarea"); if(form.isConnected) (f || form.querySelector("[data-close]")).focus(); }, 30);
  return form;
}
function confirmBox(title, msg, okText, onOk, danger = false) {
  openModal(title, `<p class="confirm-msg">${esc(msg)}</p>`, { saveText: okText, danger, onSave: () => onOk() });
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
const kpi = (label, value, icon = "chart", tone = "", detail = "") => `
  <article class="kpi-card"><div class="kpi-top"><span class="kpi-lbl">${esc(label)}</span>
  <span class="kpi-ic ${tone}">${ic(icon)}</span></div><div class="kpi-val">${value}</div>
  ${detail ? `<div class="kpi-foot">${detail}</div>` : ""}</article>`;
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
  return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="روند هفتگی حضور"><defs><linearGradient id="fillG" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="var(--primary)" stop-opacity=".3"/><stop offset="1" stop-color="var(--primary)" stop-opacity="0"/></linearGradient></defs>${grid}<path d="${area}" fill="url(#fillG)"/><path d="${path}" class="gp"/>${dots}${val}${labels}</svg>`;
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
  const risk = dashboardHistory ? atRisk(cls, iso, jy, jm) : [];
  const mt = dashboardHistory ? monthTotals(cls, jy, jm) : {rate:null};
  const doneN = cls.filter(c => c.students.length && dayStats(c, iso).u === 0).length;
  const absent = [];
  cls.forEach(c => c.students.forEach(s => { if (statusOf(c, iso, s.id) === "a") absent.push({ c, s }); }));
  const trend = [];
  chartData = dashboardHistory ? trend : null;
  if (dashboardHistory) trend.push(...weeklyTrend(cls, iso, 8));

  const colors = { p: "var(--ok-solid)", a: "var(--bad-solid)", e: "var(--exc-solid)", u: "var(--surface-hover)" };
  let percent = 0;
  const arcs = Object.entries(colors).filter(([key]) => st[key]).map(([key, color]) => {
    const start = percent;
    percent += 100 * st[key] / st.total;
    return `${color} ${start}% ${percent}%`;
  });
  const distribution = arcs.length ? `conic-gradient(${arcs.join(",")})` : "var(--surface-hover)";

  const cards = cls.map(c => {
    const d = dayStats(c, iso), done = c.students.length && d.u === 0;
    return `<article class="card cls-card">
      <header><div><h3>${esc(c.name)}</h3><p>${esc(classTeachers(c) || "مدرس ثبت نشده")}</p></div>${done ? '<span class="tag ok">تکمیل</span>' : `<span class="tag">${fa(d.marked)} از ${fa(d.total)}</span>`}</header>
      ${segBar(d)}
      <footer><span class="tally"><b class="t-p">${fa(d.p)}</b> حاضر · <b class="t-a">${fa(d.a)}</b> غایب</span><button class="btn sm" data-act="open-roll" data-cid="${esc(c.id)}">ثبت حاضری</button></footer>
    </article>`;
  }).join("");

  const riskRows = risk.slice(0, 8).map(r => {
    return `<div class="list-row"><span class="avatar sm">${personIcon}</span><div class="grow"><strong>${esc(r.s.name)}</strong><small>${esc(r.c.name)}</small></div>${r.streak >= 2 ? `<span class="tag bad">${fa(r.streak)} روز متوالی</span>` : `<span class="tag warn">${fa(r.abs)} غیبت ماهانه</span>`}</div>`;
  }).join("");

  const absentRows = absent.slice(0, 8).map(({ c, s }) => `<div class="list-row"><span class="avatar sm">${personIcon}</span><div class="grow"><strong>${esc(s.name)}</strong><small>${esc(c.name)}</small></div></div>`).join("");
  const audit = S.data.auditLog.slice(0, 8).map(a => `<div class="list-row"><div class="grow"><strong>${esc(a.actor)} · ${esc(a.action)}</strong><small>${esc(a.detail)} · ${new Date(a.ts).toLocaleTimeString("fa-AF", { hour: "2-digit", minute: "2-digit" })}</small></div></div>`).join("");

  return `
    <div class="toolbar">${dateNav(iso)}<button class="btn primary sm" data-view="roll">${ic("check",16)} ثبت حاضری امروز</button></div>
    <section class="kpis">
      ${kpi("شاگردان امروز", fa(st.total), "users", "", fa(st.marked) + " ثبت شده")}
      ${kpi("حاضرین امروز", fa(st.p), "check", "ok", "نرخ حضور امروز " + pct(st.rate))}
      ${kpi("غایبین امروز", fa(st.a), "alert", "bad", fa(st.e) + " رخصت")}
      ${kpi("نرخ حضور این ماه", pct(mt.rate), "chart", "ok", fa(doneN) + " از " + fa(cls.length) + " صنف تکمیل شده")}
    </section>
    <div class="grid-3-1">
      <section class="card">
        <div class="card-h"><div><h2>روند هفتگی</h2><p class="muted small">میانگین درصد حضور در همه صنف‌ها، ۸ هفتهٔ اخیر</p></div></div>
        <div class="chart-box">${dashboardHistory ? areaChart(trend) : '<button class="btn" data-act="dashboard-history">نمایش روند و هشدارهای غیبت</button>'}</div>
      </section>
      <section class="card"><div class="card-h"><h2>توزیع وضعیت امروز</h2></div>
        <div class="distribution" style="background:${distribution}" aria-hidden="true"><b>${pct(st.rate)}</b></div>
        <div class="legend">${legend(st)}</div>
      </section>
    </div>
    <div class="grid-2">
      <section class="card">
        <div class="card-h"><div><h2>غایبان امروز</h2><p class="muted small">${fa(absent.length)} شاگرد</p></div></div>
        ${absentRows ? `<div class="list">${absentRows}</div>` : '<p class="muted">امروز غایبی ثبت نشده است.</p>'}
      </section>
    <section class="card">
      <div class="card-h"><div><h2>صنف‌ها</h2><p class="muted small">برای ثبت یا بررسی، روی هر صنف بزنید</p></div></div>
      <div class="cls-grid">${cards}</div>
    </section>
    </div>
    <div class="grid-2">
      <section class="card">
        <div class="card-h"><div><h2>هشدار غیبت‌های مکرر</h2><p class="muted small">دو غیبت متوالی یا سه غیبت در ماه</p></div></div>
        ${!dashboardHistory ? '<p class="muted">با نمایش روند، سوابق هشت هفته بررسی می‌شود.</p>' : riskRows ? `<div class="list">${riskRows}</div>` : '<p class="muted">هشداری وجود ندارد.</p>'}
      </section>
      <section class="card">
        <div class="card-h"><div><h2>آخرین فعالیت‌ها</h2></div></div>
        ${audit ? `<div class="list">${audit}</div>` : '<p class="muted">هنوز فعالیتی ثبت نشده است.</p>'}
      </section>
    </div>`;
}

function rollRow(c, iso, s, locked) {
  const v = statusOf(c, iso, s.id);
  const meta = [s.father ? "فرزند " + s.father : "", s.reg ?  "شماره ثبت: " + fa(s.reg) : ""].filter(Boolean).join(" · ");
  return `<article class="roll-row st-${v || "u"}">
    <div class="who"><span class="avatar">${personIcon}</span><div><strong>${esc(s.name)}</strong><small>${esc(meta)}</small></div></div>
    <div class="status-group" role="group" aria-label="وضعیت ${esc(s.name)}">
      ${Object.keys(STATUS_LABEL).map(k => `<button type="button" class="${v === k ? "on-" + k : ""}" data-act="status" data-sid="${esc(s.id)}" data-v="${k}" aria-pressed="${v === k}" ${locked ? "disabled" : ""}>${STATUS_LABEL[k]}</button>`).join("")}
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
      <div class="row-gap act-grid roll-actions">
        <button class="btn primary" data-act="quick-roll" ${locked || !st.u ? "disabled" : ""}>حاضری سریع</button>
        ${bulkUndo.has(bulkKey(c)) ? `<button class="btn" data-act="undo-mark-all" ${locked ? "disabled" : ""}>${ic("undo", 15)} برگشت</button>`
          : `<button class="btn" data-act="mark-all" ${locked || !st.u ? "disabled" : ""}>${ic("check", 15)} حاضر کردن بقیه</button>`}
      </div>
    </div>
    ${locked ? `<div class="notice">${ic("lock", 16)} ثبت این تاریخ فقط برای امروز مجاز است.</div>` : ""}
    <section class="card roll-card">
      <div class="roll-top">
        <div><h2>${esc(c.name)}</h2><p>${esc(classTeachers(c) || "مدرس ثبت نشده")}${classScheduleLabel(c)}${c.subject ? " · " + esc(c.subject) : ""}</p></div>
        <div class="roll-count"><b>${fa(st.marked)}</b><span>از ${fa(st.total)}</span></div>
      </div>
      ${segBar(st)}
      <div class="legend">${legend(st)}</div>
    </section>
    <div class="toolbar sticky-tools">
      <div class="search"><span>${ic("search", 16)}</span><input class="input" type="search" data-search placeholder="جستجوی نام یا شماره ثبت" value="${esc(S.roll.q)}" aria-label="جستجوی شاگرد"></div>
      <div class="filters">${filters.map(([k, l, n]) => `<button type="button" class="chip-btn${S.roll.filter === k ? " active" : ""}" data-act="filter" data-f="${k}">${l}<b>${fa(n)}</b></button>`).join("")}</div>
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
    return `<tr><th scope="row" class="name">${fa(i + 1)}. ${esc(s.name)}</th>${cells}<td>${fa(m.p)}</td><td>${fa(m.a)}</td><td>${fa(m.e)}</td><td><b>${pct(m.rate)}</b></td></tr>`;
  }).join("");
  return `
    <div class="toolbar">
      <div class="monthnav">
        <button class="ibtn" data-act="month-prev" aria-label="ماه قبل">${ic("chevR", 18)}</button>
        <strong>${J_MONTHS[jm - 1]} ${fa(jy)}</strong>
        <button class="ibtn" data-act="month-next" aria-label="ماه بعد">${ic("chevL", 18)}</button>
      </div>
      <div class="row-gap export-actions">
        ${canExport() ? `<button class="btn primary" data-act="choose-pdf">${ic("file",16)} دانلود PDF</button>${isAdmin() ? `<button class="btn" data-act="csv">${ic("down",16)} CSV</button>` : ""}` : '<span class="tag">خروجی برای این حساب بسته است</span>'}
      </div>
    </div>
    <section class="kpis">
      ${kpi("حاضر", fa(totals.p))}
      ${kpi("غایب", fa(totals.a))}
      ${kpi("رخصت", fa(totals.e))}
      ${kpi("نرخ حضور ماه", pct(totals.rate))}
    </section>
    <section class="card">
      <div class="month-head"><div><strong>${esc(S.data.inst.name)}</strong><span>${esc(c.name)}${classScheduleLabel(c)} · مدرس: ${esc(classTeachers(c) || "—")} · ${J_MONTHS[jm - 1]} ${fa(jy)}</span></div></div>
      ${c.students.length ? `<div class="matrix-wrap" role="region" aria-label="جدول روزهای ماه" tabindex="0"><table class="matrix">
        <thead><tr><th class="name">نام شاگرد</th>${head}<th title="حاضر">✓</th><th title="غایب">✗</th><th title="رخصت">—</th><th>نرخ</th></tr></thead>
        <tbody>${rows}</tbody></table></div>
        <p class="legend-note">✓ حاضر　 ✗ غایب　 — رخصت　 · ثبت‌نشده</p>`
        : emptyState("این صنف شاگرد ندارد", "از بخش صنف‌ها و شاگردان، شاگرد اضافه کنید.")}
    </section>`;
}

function vClasses() {
  const admin = isAdmin();
  const c = managedClass();
  const list = manageableClasses().map(x => `<button type="button" class="pick${c && x.id === c.id ? " active" : ""}" data-act="pick-class" data-cid="${esc(x.id)}"><strong>${esc(x.name)}</strong><small>${esc(classTeachers(x) || "بدون مدرس")}${x.id===c?.id ? " · "+fa(x.students.length)+" شاگرد" : ""}</small></button>`).join("");
  const side = `<section class="card">
    <div class="card-h"><h2>صنف‌ها</h2>${admin ? `<button class="btn sm primary" data-act="new-class">${ic("plus", 15)} صنف</button>` : ""}</div>
    ${list || '<p class="muted">هنوز صنفی نیست.</p>'}
  </section>`;
  if (!c) return `<div class="split">${side}${noClassState()}</div>`;
  const rows = c.students.map((s, i) => `<tr>
    <td data-label="ردیف" class="n">${fa(i + 1)}</td>
    <td data-label="نام و تخلص" class="nm"><strong>${esc(s.name)}</strong></td>
    <td data-label="نام پدر">${esc(s.father) || "—"}</td>
    <td data-label="شماره ثبت">${esc(fa(s.reg)) || "—"}</td>
    <td class="act">
      <button class="ibtn sm" data-act="edit-student" data-sid="${esc(s.id)}" aria-label="ویرایش ${esc(s.name)}">${ic("edit", 15)}</button>
      ${admin ? `<button class="ibtn sm danger" data-act="del-student" data-sid="${esc(s.id)}" aria-label="حذف ${esc(s.name)}">${ic("trash", 15)}</button>` : ""}
    </td></tr>`).join("");
  return `<div class="split">${side}
    <div>
      <section class="card">
        <div class="card-h">
          <div><h2>${esc(c.name)}</h2><p class="muted small">${esc(classTeachers(c) || "مدرس ثبت نشده")}${classScheduleLabel(c)}${c.subject ? " · " + esc(c.subject) : ""}</p></div>
          ${admin ? `<div class="row-gap"><button class="btn sm ghost" data-act="edit-class">${ic("gear", 15)} تنظیمات صنف</button><button class="btn sm danger" data-act="del-class">${ic("trash", 15)} حذف صنف</button></div>` : ""}
        </div>
        <div class="card-h">
          <h3 class="sub-h">فهرست شاگردان (${fa(c.students.length)})</h3>
          <div class="row-gap"><button class="btn sm ghost" data-act="bulk-add">${ic("up", 15)} افزودن گروهی</button><button class="btn sm primary" data-act="new-student">${ic("plus", 15)} شاگرد جدید</button></div>
        </div>
        ${c.students.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>ردیف</th><th>نام و تخلص</th><th>نام پدر</th><th>شماره ثبت</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>`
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
      <header><span class="avatar">${personIcon}</span><div><strong>${esc(t.name)}</strong><small dir="ltr">${esc(t.email)}</small>${t.enrolled ? "" : `<small dir="ltr">UID: ${esc(t.id)}</small>`}</div><span class="tag ${off ? "bad" : "ok"}">${off ? "غیرفعال" : "فعال"}</span></header>
      <div class="chips">${names.length ? names.map(n => `<span class="chip">${esc(n)}</span>`).join("") : '<span class="muted">بدون صنف</span>'}</div>
      <div class="chips">
        <span class="chip">${t.canExport !== false ? "خروجی: مجاز" : "خروجی: بسته"}</span>
        ${t.onlyToday ? '<span class="chip">فقط امروز</span>' : ""}
        <span class="chip">${stuNames.length ? "شاگردان: " + esc(stuNames.join("، ")) : "شاگردان: بسته"}</span>
      </div>
      <footer>
        ${t.enrolled ? "" : `<button class="btn sm primary" data-act="enroll" data-tid="${esc(t.id)}">تأیید دسترسی حساب قدیمی</button>`}
        <button class="btn sm ghost" data-act="edit-teacher" data-tid="${esc(t.id)}">${ic("edit", 14)} ویرایش</button>
        <button class="btn sm ghost" data-act="reset-pw" data-email="${esc(t.email)}">${ic("key", 14)} تغییر رمز</button>
        <button class="btn sm ${off ? "" : "danger"}" data-act="toggle-teacher" data-tid="${esc(t.id)}">${off ? "فعال‌سازی" : "غیرفعال کردن"}</button>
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
let displayedLogo;
function paintBrand(value) {
  const logo=validLogo(value)?value:"";
  if (logo===displayedLogo) return;
  displayedLogo=logo;
  for(const el of document.querySelectorAll(".mark")) {
    el.classList.toggle("with-logo",!!logo);
    if(logo) {const img=new Image();img.src=logo;img.alt="لوگوی مرکز";el.replaceChildren(img);}
    else el.innerHTML=ic("users",24);
  }
  if(S.catalogReady) try {localStorage.setItem("hazeri.brand",logo);} catch {}
}
function editLogo() {
  openModal("لوگوی مرکز",'<label class="field"><span>فایل لوگو (PNG، JPG یا WebP)</span><input type="file" class="input" name="logo" accept="image/png,image/jpeg,image/webp" required></label>',{
    onSave:async form=>{
      const file=form.elements.logo.files[0];
      if(!file || !["image/png","image/jpeg","image/webp"].includes(file.type)) {toast("یک تصویر PNG، JPG یا WebP انتخاب کنید.","bad");return false;}
      const ref=versionRef(), url=URL.createObjectURL(file), img=new Image();
      try {
        img.src=url; await img.decode();
        const canvas=document.createElement("canvas"); canvas.width=canvas.height=256;
        const ctx=canvas.getContext("2d"), scale=256/Math.max(img.width,img.height);
        ctx.fillStyle="#fff";ctx.fillRect(0,0,256,256);
        ctx.drawImage(img,(256-img.width*scale)/2,(256-img.height*scale)/2,img.width*scale,img.height*scale);
        await S.fb.F.updateDoc(ref,{"inst.logo":canvas.toDataURL("image/jpeg",0.88)});
      } finally {URL.revokeObjectURL(url);}
    }
  });
}
function vSettings() {
  const h = fullHistory || {};
  const range = !fullHistory ? '<button class="btn" data-act="history-info">بررسی بازهٔ همهٔ سوابق</button>' : h.first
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
          <div class="row-gap"><button type="button" class="btn" data-act="logo-edit">انتخاب لوگوی مرکز</button>${S.data.inst.logo?'<button type="button" class="btn" data-act="logo-remove">حذف لوگو</button>':""}</div>
          ${fld("نام", "instName", S.data.inst.name)}
          ${fld("توضیح کوتاه", "instSub", S.data.inst.sub)}
          <div><button class="btn primary" type="submit">ذخیره تنظیمات</button></div>
        </form>
      </section>
      <section class="card">
        <h2>پشتیبان و بازیابی</h2>
        ${range}
        <p class="muted small">هفته‌ای یک بار پس از ختم درس، پشتیبان JSON را بگیرید. این فایل شامل صنف‌ها، شاگردان و تمام حاضری‌هاست. فهرست دسترسی استادان برای مراجعه در فایل می‌آید. رمزهای ورود در Firebase Authentication مدیریت می‌شوند.</p>
        <div class="row-gap"><button class="btn primary" data-act="backup">${ic("down", 16)} دانلود پشتیبان کامل</button><button class="btn" data-act="restore">${ic("up", 16)} بازیابی از فایل</button></div>
        <hr class="sep">
        <h3 class="sub-h">خروجی CSV سوابق حاضری</h3>
        ${h.first ? `<div class="range-pick">
          <label class="field"><span>از ماه</span><select class="input" id="csvFrom">${monthOptions(h, false)}</select></label>
          <label class="field"><span>تا ماه</span><select class="input" id="csvTo">${monthOptions(h, true)}</select></label>
          <button class="btn" data-act="csv-all">${ic("down", 16)} دانلود CSV</button>
        </div>` : '<p class="muted small">ابتدا بازهٔ همهٔ سوابق را بررسی کنید.</p>'}
      </section>
    </div>`;
}

const VIEWS = { dashboard: vDashboard, roll: vRoll, monthly: vMonthly, classes: vClasses, teachers: vTeachers, settings: vSettings };

function render() {
  if (!S.profile) return;
  if (isAdmin() && S.teachers === null) loadTeachers();
  const nav = navItems();
  if (!nav.includes(S.view)) S.view = nav[0];
  const cur = navMeta(S.view);
  const onStudents = S.view === "classes";
  const cl = onStudents ? manageableClasses() : allowedClasses(), ac = onStudents ? managedClass() : activeClass();
  paintBrand(S.data.inst.logo);
  $("#instName").textContent = S.data.inst.name;
  $("#instSub").textContent = S.data.inst.sub;
  $("#pageTitle").textContent = cur.title;
  $("#pageSub").textContent = cur.sub;
  $("#meAv").innerHTML = personIcon;
  $("#meName").textContent = S.profile?.name || "کاربر";
  $("#meRole").textContent = isAdmin() ? "مدیر" : "مدرس";
  $("#nav").innerHTML = nav.map(id => navBtn(id, false)).join("");
  $("#bnav").innerHTML = nav.map(id => navBtn(id, true)).join("");
  const pick = $("#classPick");
  pick.innerHTML = cl.map(c => `<option value="${esc(c.id)}"${ac && c.id === ac.id ? " selected" : ""}>${esc(classPickerLabel(c))}</option>`).join("");
  pick.title = ac ? classPickerLabel(ac) : "انتخاب صنف";
  $("#tbClass").textContent = ac && ["roll","monthly","classes"].includes(S.view) ? classPickerLabel(ac) : "";
  pick.hidden = !cl.length || !["roll", "monthly", "classes"].includes(S.view);
  const main=$("#main");
  if (S.maintenance || !S.generation) {
    const self=workingVersion && workingVersion===pointer?.staging;
    const button=!isAdmin() || self ? "" : S.maintenance
      ? '<button class="btn" data-act="cancel-stage">لغو انتقال نیمه‌تمام</button>'
      : '<button class="btn primary" data-act="migrate">راه‌اندازی و انتقال اطلاعات قبلی</button>';
    main.innerHTML=emptyState(S.maintenance?"انتقال اطلاعات در جریان است":"مرکز آمادهٔ راه‌اندازی است",
      S.maintenance?"تا پایان انتقال، ثبت حاضری متوقف است.":isAdmin()?"ابتدا پشتیبان نسخهٔ قبلی را نگه دارید. صنف‌ها و سوابق قدیمی با همان شناسه منتقل می‌شوند.":"مدیر مرکز باید یک بار انتقال اطلاعات را انجام دهد.",button);
  } else if (!S.catalogReady) {
    main.innerHTML=emptyState(catalogProblem?"دریافت صنف‌ها انجام نشد":"در حال دریافت صنف‌ها…",catalogProblem,catalogProblem?'<button class="btn" data-act="reload">تلاش دوباره</button>':"");
  } else {
    ensureView();
    main.innerHTML=viewPhase==="ready"?VIEWS[S.view]():viewPhase==="error"?emptyState("دریافت اطلاعات انجام نشد",viewError,'<button class="btn" data-act="reload">تلاش دوباره</button>'):'<p class="card muted" role="status">در حال دریافت اطلاعات این صفحه…</p>';
  }
  chartData = S.view === "dashboard" ? chartData : null;
  fitCharts();
  renderSync();
}

/* ---------- attendance actions ---------- */
function setStatusAct(sid, v) {
  const c = activeClass();
  if (!c || dateLocked(S.date)) return;
  const cur = statusOf(c, S.date, sid);
  queueMarks(c,{[sid]:cur===v?"":v});
}
function quickRoll() {
  const c=activeClass(), iso=S.date;
  if (!c || dateLocked(iso) || viewPhase!=="ready") return;
  const ids=c.students.filter(s=>!statusOf(c,iso,s.id)).map(s=>s.id);
  if (!ids.length) return;
  const form=openModal("حاضری سریع",""), body=form.querySelector(".modal-body");
  let index=0;
  function paint() {
    const current=activeClass();
    if (current?.id!==c.id || S.date!==iso || dateLocked(iso)) {closeModal();return;}
    let student=current.students.find(s=>s.id===ids[index]);
    while(index<ids.length && !student) student=current.students.find(s=>s.id===ids[++index]);
    body.innerHTML=student?`<p class="muted">${esc(c.name)} · ${esc(fmtDateFa(iso))}</p>
      <p>شاگرد ${fa(index+1)} از ${fa(ids.length)}</p><h2>${esc(student.name)}</h2>
      <p>${esc([student.father && "فرزند "+student.father,student.reg && "شماره ثبت "+student.reg].filter(Boolean).join(" · "))}</p>
      <div class="quick-options">${Object.entries(STATUS_LABEL).map(([k,v])=>`<button type="button" class="btn" data-quick="${k}">${STATUS_SYM[k]} ${v}</button>`).join("")}</div>`
      : '<p role="status">حاضری این فهرست تکمیل شد.</p>';
    body.querySelector("button")?.focus();
  }
  body.addEventListener("click",e=>{
    const v=e.target.closest("[data-quick]")?.dataset.quick, current=activeClass();
    if (!v || current?.id!==c.id || iso!==S.date || !current.students.some(s=>s.id===ids[index])) {paint();return;}
    if(queueMarks(current,{[ids[index]]:v})) {index++;paint();}
  });
  paint();
}
const bulkUndo = new Map();
const bulkKey = c => JSON.stringify([S.uid, S.owner, S.generation, c.id, S.date]);

function rememberBulkChanges(c, marks, bulk) {
  const key = bulkKey(c);
  if (bulk) {
    bulkUndo.set(key, new Set(Object.keys(marks)));
    return;
  }
  const ids = bulkUndo.get(key);
  if (!ids) return;
  for (const id of Object.keys(marks)) ids.delete(id);
  if (!ids.size) bulkUndo.delete(key);
}

function markAllPresent() {
  const c = activeClass();
  if (!c || dateLocked(S.date) || bulkUndo.has(bulkKey(c))) return;
  const pending = c.students.filter(s => !statusOf(c, S.date, s.id));
  if (pending.length) queueMarks(c, Object.fromEntries(pending.map(s => [s.id, "p"])), true);
}

function undoAllPresent() {
  const c = activeClass();
  if (!c || dateLocked(S.date)) return;
  const key = bulkKey(c), ids = bulkUndo.get(key);
  if (!ids) return;
  const restore = c.students.filter(s => ids.has(s.id) && statusOf(c, S.date, s.id) === "p");
  if (restore.length && !queueMarks(c, Object.fromEntries(restore.map(s => [s.id, ""])))) return;
  if (bulkUndo.delete(key)) render();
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
      <div class="acc-who"><span class="avatar sm">${personIcon}</span><strong>${esc(t.name)}</strong></div>
      <div class="chips">
        <label class="chip"><input type="checkbox" name="acc" value="${esc(t.id)}"${has ? " checked" : ""}> دسترسی به حاضری</label>
        <label class="chip"><input type="checkbox" name="stu" value="${esc(t.id)}"${stu ? " checked" : ""}${has ? "" : " disabled"}> افزودن و ویرایش شاگردان</label>
      </div></div>`;
  }).join("")}</div></div>`;
}
function updateClassAccess(batch,cid,acc,stu,previous) {
  const F=S.fb.F;
  for (const t of S.teachers || []) {
    const prior = previous.get(t.id);
    if(t.active===false || !prior) continue;
    const allow=acc.has(t.id), manage=allow && stu.has(t.id);
    const patch={};
    if(prior.access!==allow) patch.classIds=allow?F.arrayUnion(cid):F.arrayRemove(cid);
    if(prior.manage!==manage || (prior.access && !allow)) patch.studentClassIds=manage?F.arrayUnion(cid):F.arrayRemove(cid);
    if(Object.keys(patch).length) batch.update(F.doc(S.db,"profiles",t.id),patch);
  }
}
function assignedTeacherNames(c, teachers) {
  return teachers.filter(t => t.active !== false && t.enrolled !== false && (t.classIds || []).includes(c.id))
    .map(t => t.name).filter(Boolean).sort((a,b) => a.localeCompare(b,"fa")).join("، ");
}
function classTeachers(c) {
  if (!isAdmin()) return assignedTeacherNames(c, [S.profile]);
  return assignedTeacherNames(c, S.teachers || []);
}
function classScheduleForm(c) {
  return fld("ساعت درس","time",c?.time,"مثلاً ۸:۰۰ تا ۹:۳۰") +
    `<label class="field"><span>نوع برگزاری صنف</span><select class="input" name="mode"><option value="">انتخاب کنید</option>
    ${Object.entries(classModes).map(([key,label])=>`<option value="${key}" ${c?.mode===key?"selected":""}>${label}</option>`).join("")}</select></label>`;
}
function classScheduleLabel(c) {
  return [classModes[c.mode],c.time].filter(Boolean).map(t=>" · "+esc(fa(t))).join("");
}
async function classForm(c) {
  if (!isAdmin()) return;
  if (S.teachers === null) await loadTeachers();
  if (teacherDirectory?.failed) { toast("ابتدا فهرست مدرسان را دوباره بارگذاری کنید.", "bad"); return; }
  const previous = new Map((S.teachers || []).filter(t => t.active !== false).map(t => [t.id, {
    access: (t.classIds || []).includes(c?.id), manage: (t.studentClassIds || []).includes(c?.id)
  }]));
  const isNew = !c;
  const body = fld("نام صنف *", "name", c?.name, "مثلاً: صنف دهم الف") + classScheduleForm(c) + fld("مضمون", "subject", c?.subject) + accessSection(c);
  const form = openModal(isNew ? "صنف جدید" : "تنظیمات صنف", body, {
    wide: true,
    onSave: async f => {
      const fd = new FormData(f), acc = new Set(fd.getAll("acc")), stu = new Set(fd.getAll("stu"));
      const v = fields(f);
      if (!v.name) { toast("نام صنف را وارد کنید.", "bad"); return false; }
      const id=c?.id || uid();
      const details={name:v.name,time:v.time || "",mode:v.mode || "",subject:v.subject || ""};
      await writeBatchEdit(batch=>{
        if(isNew) batch.set(classRef(id),classFields(details,Date.now()));
        else batch.update(classRef(id),details);
        updateClassAccess(batch,id,acc,stu,previous);
      },isNew?"ایجاد صنف":"ویرایش صنف",v.name);
      S.data.activeId=id; S.view="classes";
      render();
      return true;
    }
  });
  /* "add and edit students" needs access to the class first */
  form.addEventListener("change", e => {
    const t = e.target;
    if (t.name !== "acc") return;
    const s = form.querySelector(`input[name="stu"][value="${CSS.escape(t.value)}"]`);
    if (s) { s.disabled = !t.checked; if (!t.checked) s.checked = false; }
  });
}
function deleteClass() {
  if (!isAdmin()) return;
  const c = activeClass();
  if (!c) return;
  confirmBox("حذف صنف", `صنف «${c.name}» با سوابق آن از فهرست فعال و دسترسی استادان خارج شود؟`, "حذف صنف", async () => {
    await writeBatchEdit(b=>b.update(classRef(c.id),{deleted:true}),"حذف صنف",c.name);
    toast("صنف از فهرست فعال حذف شد.","ok");
  },true);
}

function studentForm(s) {
  const c = managedClass();
  if (!c || !canManageStudents(c.id)) return;
  const isNew = !s;
  const dests = manageableClasses();
  const moveTo = dests.length > 1
    ? `<label class="field"><span>صنف</span><select class="input" name="cls">${dests.map(x => `<option value="${esc(x.id)}"${x.id === c.id ? " selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>` : "";
  openModal(isNew ? "شاگرد جدید" : "ویرایش شاگرد",
    fld("نام و تخلص *", "name", s?.name) + fld("نام پدر", "father", s?.father) +
    `<div class="two">${fld("شماره ثبت", "reg", s?.reg)}${fld("نمبر امتحان", "ex", s?.ex)}</div>` +
    fld("یادداشت", "note", s?.note) + moveTo,
    {
      onSave: async f => {
        const v = fields(f);
        if (!v.name) { toast("نام شاگرد را وارد کنید.", "bad"); return false; }
        const dest = dests.find(x => x.id === (v.cls || c.id)) || c;
        const rec = { id: s?.id || uid(), name: v.name, father: v.father || "", reg: v.reg || "", ex: v.ex || "", phone: "", note: v.note || "" };
        const F=S.fb.F, target=F.doc(classRef(dest.id),"students",rec.id);
        await writeBatchEdit(batch=>{
          if (s && c.id===dest.id) {
            const {id,...patch}=rec;
            batch.update(target,patch);
          } else {
            batch.set(target,studentFields(rec,Date.now()));
            if(s) {
              batch.set(F.doc(versionRef(),"moves",rec.id),{from:c.id,to:dest.id,at:F.serverTimestamp(),actor:S.uid});
              batch.delete(F.doc(classRef(c.id),"students",rec.id));
            }
          }
        },isNew?"افزودن شاگرد":"ویرایش شاگرد",rec.name);
        toast("اطلاعات شاگرد ذخیره شد.","ok");
        return true;
      }
    });
}
function bulkForm() {
  const c = managedClass();
  if (!c || !canManageStudents(c.id)) return;
  openModal("افزودن گروهی شاگردان",
    `<p class="muted small">هر شاگرد در یک سطر: نام، نام پدر، شماره ثبت (با ویرگول جدا کنید).</p>
     <label class="field"><span>فهرست</span><textarea class="input area" name="list" rows="8" placeholder="احمد کریمی, محمود, 101"></textarea></label>`,
    {
      saveText: "افزودن", onSave: async f => {
        const lines = fv(f, "list").split(/\r?\n/).map(l => l.trim()).filter(Boolean);
        if (!lines.length) { toast("فهرست خالی است.", "bad"); return false; }
        const rows=lines.map(l=>l.split(/[,،\t]/).map(v=>v.trim())).filter(p=>p[0]);
        if(!rows.length || rows.length>400) {toast("در هر نوبت بین ۱ تا ۴۰۰ شاگرد وارد کنید.","bad");return false;}
        const now=Date.now(), F=S.fb.F;
        await writeBatchEdit(batch=>rows.forEach(([name,father="",reg=""],i)=>{
          batch.set(F.doc(classRef(c.id),"students",uid()),{name,father,reg,phone:"",ex:"",note:"",order:now+i});
        }),"افزودن گروهی",c.name);
        toast(`${fa(rows.length)} شاگرد افزوده شد.`,"ok");
        return true;
      }
    });
}
function deleteStudent(sid) {
  if (!isAdmin()) return;
  const c = activeClass();
  const s = c?.students.find(x => x.id === sid);
  if (!s) return;
  confirmBox("حذف شاگرد", `«${s.name}» از فهرست حذف شود؟ سوابق حاضری قبلی حفظ می‌شود.`, "حذف", async () => {
    await writeBatchEdit(b=>b.delete(S.fb.F.doc(classRef(c.id),"students",sid)),"حذف شاگرد",s.name);
  },true);
}


/* ---------- teachers ---------- */
let teacherDirectory = null;
function stopTeacherDirectory() {
  if (!teacherDirectory) return;
  for (const stop of teacherDirectory.stops) stop();
  teacherDirectory.resolve();
  teacherDirectory = null;
}
function loadTeachers() {
  if (teacherDirectory) return teacherDirectory.ready;
  const directory = {stops: [], failed: false};
  directory.ready = new Promise(resolve => { directory.resolve = resolve; });
  teacherDirectory = directory;
  const F = S.fb.F;
  let profiles, members;
  function publish() {
    if (directory !== teacherDirectory || directory.failed || !profiles || !members) return;
    S.teachers = profiles.map(t => ({...t, enrolled: members.has(t.id)}));
    directory.resolve();
    render();
  }
  function failed() {
    if (directory !== teacherDirectory || directory.failed) return;
    directory.failed = true;
    S.teachers = [];
    directory.resolve();
    toast("دریافت دسترسی مدرسان انجام نشد. صفحه را تازه کنید.", "bad");
    render();
  }
  directory.stops.push(F.onSnapshot(F.query(F.collection(S.db,"profiles"),F.where("owner","==",S.uid)), snapshot => {
    profiles = snapshot.docs.map(d => ({...d.data(),id:d.id})).filter(t => t.role === "teacher");
    publish();
  }, failed));
  directory.stops.push(F.onSnapshot(F.collection(rootRef(),"members"), snapshot => {
    members = new Set(snapshot.docs.map(d => d.id));
    publish();
  }, failed));
  return directory.ready;
}
function teacherForm(t) {
  const isNew = !t, classes = S.data.classes;
  const sel = new Set(t ? t.classIds || [] : []), ssel = new Set(t ? t.studentClassIds || [] : []);
  const classRows = classes.map(c => {
    const has = sel.has(c.id), stu = has && ssel.has(c.id);
    return `<div class="acc-row">
      <div class="acc-who"><strong>${esc(c.name)}</strong></div>
      <div class="chips">
        <label class="chip"><input type="checkbox" name="classIds" value="${esc(c.id)}"${has ? " checked" : ""}> دسترسی به حاضری</label>
        <label class="chip"><input type="checkbox" name="studentIds" value="${esc(c.id)}"${stu ? " checked" : ""}${has ? "" : " disabled"}> افزودن و ویرایش شاگردان</label>
      </div></div>`;
  }).join("");
  const body = fld("نام مدرس *", "name", t?.name) + fld("شماره تماس", "phone", t?.phone) +
    (isNew
      ? fld("ایمیل ورود *", "email", "", "teacher@example.com", "email") +
        `<div class="field"><span>رمز عبور اولیه (حداقل ۶ حرف)</span><div class="row-gap"><input class="input ltr" name="password" value="${genPassword()}" autocomplete="off"><button type="button" class="btn sm ghost" data-act="gen-pw">تولید</button></div></div>`
      : `<p class="muted small" dir="ltr">ایمیل: ${esc(t.email)}</p>`) +
    `<div class="field"><span>صنف‌های مجاز</span>${classes.length ? `<div class="acc-list">${classRows}</div><p class="muted small">همین دسترسی را از «صنف‌ها و شاگردان ← تنظیمات صنف» هم می‌توان داد.</p>` : '<span class="muted">ابتدا یک صنف بسازید.</span>'}</div>
     <div class="field"><span>مجوزها</span><div class="chips">
       <label class="chip"><input type="checkbox" name="canExport"${!t || t.canExport !== false ? " checked" : ""}> خروجی PDF</label>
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
          S.teachers = [created, ...(S.teachers || []).filter(t => t.id !== created.id)];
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
  if (!isAdmin()) return;
  const c = activeClass();
  if (!c) return;
  if (!canExport()) { toast("خروجی برای این حساب بسته است.", "bad"); return; }
  const { jy, jm } = S.month, days = monthDays(jy, jm);
  const rows = [["ردیف", "نام", "نام پدر", "شماره ثبت", ...days.map(d => d.jd), "حاضر", "غایب", "رخصت", "نرخ %"]];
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
  pdfLoading = load("pdf-data.js").then(() => load("pdf.js?v=4")).catch(e => { pdfLoading = null; throw e; });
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
    const bytes = await makeMonthlyPdf({...c, teacher: classTeachers(c)}, jy, jm, lang, S.data.inst);
    download(`hazeri-${c.name}-${jy}-${pad2(jm)}-${lang}.pdf`, bytes, "application/pdf");
    toast(`گزارش PDF ماه ${J_MONTHS[jm - 1]} آماده و دانلود شد.`, "ok");
  } catch (e) {
    console.error(e);
    toast("ساخت PDF انجام نشد؛ اتصال اینترنت را بررسی کنید و دوباره امتحان کنید.", "bad");
  } finally { pdfBusy = false; }
}
async function saveBackup(data) {
  const token=session;
  const teacherAccess=(await fetchTeachers()).map(({id,email,name,phone,classIds,studentClassIds,active,enrolled,canExport,onlyToday})=>
    ({id,email,name,phone,classIds,studentClassIds,active,enrolled,canExport,onlyToday}));
  if(token!==session || !isAdmin()) fail("حساب مدیر تغییر کرد.");
  for (const c of data.classes) c.teacher = assignedTeacherNames(c,teacherAccess);
  const h=historyInfo(data), t=todayISO();
  download(`hazeri-backup-${h.first || t}_to_${h.last || t}.json`,JSON.stringify({...buildBackup(data),teacherAccess},null,2),"application/json;charset=utf-8");
}
async function completeData(period=null) {
  if (!isAdmin() || !S.generation || S.maintenance || entries().length) fail("برای پشتیبان، ابتدا انتقال و ارسال ثبت‌های همین دستگاه را تکمیل کنید.");
  const token=session, gen=S.generation;
  const data=await readFull(gen,period);
  const root=await S.fb.F.getDocFromServer(rootRef());
  if (token!==session || root.data()?.live!==gen || root.data()?.staging) fail("نسخهٔ مرکز تغییر کرد. دوباره تلاش کنید.");
  if(!period) fullHistory=historyInfo(data); return data;
}
async function downloadBackup() {
  const data=await completeData(); await saveBackup(data); render();
}

/* every recorded mark between two months (inclusive), one row per student and day */
async function exportAllCsv() {

  const [fy, fm] = $("#csvFrom").value.split("-").map(Number), [ty, tm] = $("#csvTo").value.split("-").map(Number);
  const from = jToISO(fy, fm, 1), to = jToISO(ty, tm, jMonthLen(ty, tm));
  if (from > to) { toast("ماه شروع باید پیش از ماه پایان باشد.", "bad"); return; }
  const data=await completeData([from,to]);
  const jstr = iso => { const [y, m, d] = isoToJ(iso); return `${y}/${pad2(m)}/${pad2(d)}`; };
  const rows = [["صنف", "نام شاگرد", "نام پدر", "شماره ثبت", "تاریخ شمسی", "تاریخ میلادی", "روز", "وضعیت"]];
  data.classes.forEach(c => {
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
async function applyRestore(next,mode,safety) {
  if(entries().length) fail("ابتدا صف حاضری همین دستگاه را بررسی کنید.");
  const live=S.generation;
  await stageData(live,async()=>{
    const current=await readFull(live);
    if(safety) await saveBackup(current);
    const data=mode==="merge"?mergeData(current,next):next;
    data.auditLog.unshift({actor:S.profile.name,role:S.role,ts:Date.now(),action:"بازیابی پشتیبان",detail:mode==="merge"?"ادغام":"جایگزینی"});
    return data;
  });
  toast("بازیابی تکمیل شد.","ok");
}

function restorePreview(next, fileName, exportedAt) {
  const cur = fullHistory, inc = historyInfo(next);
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
      <label class="radio"><input type="radio" name="mode" value="replace"><div><b>جایگزینی کامل</b><small>اطلاعات فعلی با محتوای فایل عوض می‌شود.</small></div></label>
      <label class="radio"><input type="radio" name="mode" value="merge" checked><div><b>ادغام</b><small>اطلاعات فعلی می‌ماند و صنف‌ها، شاگردان و روزهای فایل به آن افزوده می‌شود؛ اگر برای یک شاگرد و روز در هر دو ثبت باشد، فایل ملاک است.</small></div></label>
    </div>
    <label class="chip"><input type="checkbox" name="safety" checked> پیش از بازیابی، نسخهٔ پشتیبان اطلاعات فعلی هم دانلود شود</label>
    ${idNote}`, {
    saveText: "بازیابی", wide: true, onSave: f => {
      const mode = new FormData(f).get("mode") === "merge" ? "merge" : "replace";
      return applyRestore(next,mode,f.elements.namedItem("safety").checked);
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
    reader.onload = async () => {
      let next, meta = null;
      try { next = parseBackup(reader.result); meta = JSON.parse(reader.result); }
      catch (e) { toast("فایل پشتیبان نامعتبر است.", "bad"); return; }
      if (!next.classes.length) { toast("این فایل هیچ صنفی ندارد و بازیابی نمی‌شود.", "bad"); return; }
      try { checkPayload(next); await completeData(); } catch(e) {toast(messageOf(e),"bad");return;}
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
      authMessage="";
      S.fb.Au.signOut(S.fb.auth);
    });
  },
  theme: () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"),
  "sync-retry": pendingDialog,
  "dashboard-history":()=>{dashboardHistory=true; render();},
  "history-info":async()=>{await completeData(); render();},
  reload:()=>location.reload(),
  migrate:migrateLegacy,
  "cancel-stage":()=>confirmBox("لغو انتقال","فقط اگر مدیر دیگری در حال انتقال نیست، عملیات نیمه‌تمام را لغو کنید. نسخهٔ فعال حفظ می‌شود.","لغو انتقال",()=>setPointer(pointer,{live:pointer.live,staging:""}),true),
  "day-prev": () => { S.date = stepISO(S.date, -1); render(); },
  "day-next": () => { if (S.date < S.today) { S.date = stepISO(S.date, 1); render(); } },
  "day-today": () => { S.date = S.today; render(); },
  "open-roll": el => { S.data.activeId = el.dataset.cid; S.view = "roll"; render(); },
  status: el => setStatusAct(el.dataset.sid, el.dataset.v),
  filter: el => { S.roll.filter = el.dataset.f; render(); },
  "mark-all": markAllPresent,
  "undo-mark-all": undoAllPresent,
  "quick-roll": quickRoll,
  "month-prev": () => { S.month = shiftMonth(S.month.jy, S.month.jm, -1); render(); },
  "month-next": () => { S.month = shiftMonth(S.month.jy, S.month.jm, 1); render(); },
  csv: exportCsv,
  "choose-pdf":()=>openModal("زبان گزارش PDF",'<label class="radio"><input type="radio" name="lang" value="fa" checked>فارسی</label><label class="radio"><input type="radio" name="lang" value="ar">العربية</label>',{
    saveText:"دانلود PDF",onSave:f=>exportPdf(fv(f,"lang"))
  }),
  "pick-class": el => { S.data.activeId = el.dataset.cid; render(); },
  "new-class": () => classForm(null),
  "edit-class": () => classForm(managedClass()),
  "del-class": deleteClass,
  "new-student": () => studentForm(null),
  "edit-student": el => studentForm(managedClass()?.students.find(x => x.id === el.dataset.sid)),
  "del-student": el => deleteStudent(el.dataset.sid),
  "bulk-add": bulkForm,
  enroll:el=>{
    const t=S.teachers.find(t=>t.id===el.dataset.tid);
    confirmBox("تأیید دسترسی استاد",`آیا شناسهٔ ${t.id} و ایمیل ${t.email} با حساب همین استاد در Firebase Authentication مطابقت دارند و صنف‌ها درست‌اند؟`,"تأیید",async()=>{
      await S.fb.F.setDoc(S.fb.F.doc(rootRef(),"members",t.id),{approved:true});
      t.enrolled=true; render();
    });
  },
  "logo-edit":editLogo,
  "logo-remove":()=>confirmBox("حذف لوگو","لوگوی مرکز حذف شود؟","حذف",()=>S.fb.F.updateDoc(versionRef(),{"inst.logo":""})),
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
  const sidebar = $("#sidebar"), menu = $("#tbMenuBtn"), backdrop = $("#sbBackdrop");
  function toggleMenu(open) {
    sidebar.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    $(".app-body").inert = open;
    $("#bnav").inert = open;
    menu.setAttribute("aria-expanded", String(open));
    if (open) $("#sbCloseBtn").focus();
    else if (sidebar.contains(document.activeElement)) menu.focus();
  }
  menu.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
  menu.setAttribute("aria-controls", "sidebar");
  menu.setAttribute("aria-expanded", "false");
  menu.onclick = () => toggleMenu(true);
  backdrop.onclick = () => toggleMenu(false);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && sidebar.classList.contains("open")) toggleMenu(false);
  });
  matchMedia("(max-width: 960px)").addEventListener("change", () => {
    if (sidebar.classList.contains("open")) toggleMenu(false);
  });
  $("#sbCloseBtn").innerHTML = ic("x");
  $("#sbCloseBtn").onclick = () => toggleMenu(false);
  sidebar.addEventListener("click", e => {
    if (e.target.closest("[data-view],[data-act=logout]")) toggleMenu(false);
  });
  $("#pwToggle").textContent = "◉";
  $("#pwToggle").onclick = () => {
    const input = $("#loginPass");
    input.type = input.type === "password" ? "text" : "password";
    $("#pwToggle").setAttribute("aria-pressed", String(input.type === "text"));
  };
  const icons = {"clipboard-check":"check", "bar-chart-3":"chart", "file-text":"file", lock:"lock"};
  document.querySelectorAll("[data-ic]").forEach(el => { el.innerHTML = ic(icons[el.dataset.ic]); });
  document.addEventListener("click", e => {
    const v = e.target.closest("[data-view]");
    if (v) { S.view = v.dataset.view; render(); $(".main-col").scrollTop=0; window.scrollTo({ top: 0 }); return; }
    const a = e.target.closest("[data-act]");
    if (a && !a.disabled && ACT[a.dataset.act]) {
      const result=ACT[a.dataset.act](a);
      if(result?.then) {a.disabled=true;result.catch(e=>toast(messageOf(e),"bad")).finally(()=>{a.disabled=false;});}
    }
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
    const inst={name:fv(f,"instName") || DEFAULT_INST.name,sub:fv(f,"instSub")};
    S.fb.F.updateDoc(versionRef(),{"inst.name":inst.name,"inst.sub":inst.sub}).then(()=>toast("تنظیمات ذخیره شد.","ok")).catch(e=>toast(messageOf(e),"bad"));
  });
  window.addEventListener("online",()=>{syncFailure="";flushAttendance();renderSync();});
  window.addEventListener("offline",renderSync);
  window.addEventListener("storage",e=>{if(e.key?.startsWith(outboxPrefix())) {flushAttendance();renderSync();}});
  const refreshToday=()=>{const today=todayISO();if(today!==S.today){
    if(S.date===S.today) S.date=today;
    S.today=today; if(S.profile)render();
  }};
  document.addEventListener("visibilitychange",refreshToday);
  setInterval(refreshToday,30000);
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
let authMessage="";
async function boot() {
  try { paintBrand(localStorage.getItem("hazeri.brand")); } catch {}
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
  let previousUid=null;
  authMessage=sessionStorage.getItem("hazeri-login-message") || "";
  sessionStorage.removeItem("hazeri-login-message");
  S.fb.Au.onAuthStateChanged(S.fb.auth,user=>{
    if(previousUid && previousUid!==user?.uid) {
      // Drop the SDK's in-memory roster cache on shared browsers.
      if(authMessage) sessionStorage.setItem("hazeri-login-message",authMessage);
      resetCloudSession(); location.reload(); return;
    }
    previousUid=user?.uid || null;
    startCloud(user);
  });
}
boot();
