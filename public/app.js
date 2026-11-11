import { PROJECTS, PERIODS } from "./config.js";

// Pengguna contoh dari server (token JWT fiktif yang dikenali mock F-1). Dengan F-1 nyata, bagian ini diganti halaman login.
const USERS = [...(await (await fetch("/demo/users")).json()), { token: "", label: "Tanpa token" }];

const API = "/api/v1";
const ORDER = [null, "ready_to_close", "approved", "handed_over", "closed"];
const STATUS_LABEL = { ready_to_close: "Siap ditutup", approved: "Disetujui", handed_over: "Diserahterimakan", closed: "Ditutup" };
const UAT_LABEL = { not_submitted: "Belum diajukan", approved: "Disetujui klien", revision: "Perlu revisi" };
const CATEGORY_LABEL = { final_deliverable: "Deliverable akhir", uat_approval: "UAT", documentation: "Dokumentasi", handover: "Handover", closure: "Closure" };

const $ = (sel) => document.querySelector(sel);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const dateFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
const dateTimeFmt = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" });
const fmtDate = (s) => (s ? dateFmt.format(new Date(s.length === 10 ? s + "T00:00:00+07:00" : s)) : "");
const fmtDateTime = (s) => (s ? dateTimeFmt.format(new Date(s)) : "");

const ROLE_LABEL = { PM: "Project Manager", SPECIALIST: "Tenaga ahli" };
const state = {
  projectId: PROJECTS[0].id, token: USERS[0].token, view: "dashboard", tab: "closure", period: "2026-10", log: [],
  closure: null, closureError: null, report: null, reportError: null,
  rows: [], rowsLoaded: false, search: "", filter: "",
};
const currentUser = () => USERS.find((u) => u.token === state.token) ?? USERS[USERS.length - 1];
const projectOf = (id) => PROJECTS.find((p) => p.id === id);

// ---------- Panggilan API (semua lewat sini, dicatat di log) ----------
async function api(method, path, body) {
  const headers = {};
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  if (body) headers["Content-Type"] = "application/json";
  const started = new Date();
  let status = 0, json = null;
  try {
    const res = await fetch(API + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
    status = res.status;
    const text = await res.text();
    try { json = text ? JSON.parse(text) : null; } catch { json = { code: "RESPON_BUKAN_JSON", message: text.slice(0, 120) }; }
  } catch {
    json = { code: "TIDAK_TERHUBUNG", message: "Server D-3 tidak menjawab. Pastikan npm start masih berjalan." };
  }
  state.log.unshift({ time: started, method, path: PROJECTS.reduce((t, p) => t.replace(p.id, "{projectId}"), path), status });
  state.log = state.log.slice(0, 20);
  renderLog();
  return { status, json };
}
const base = () => `/projects/${state.projectId}`;

// ---------- Banner ----------
function showError(res, action) {
  const j = res.json || {};
  const details = (j.details || []).map((d) => `<li>${esc(d.field)}: ${esc(d.reason)}</li>`).join("");
  const hint = { 401: "Pilih pengguna yang punya token.", 403: "Hanya PM proyek ini yang boleh mengubah atau melihatnya.", 503: "Salah satu sumber (F-1, D-1, atau E-5) tidak bisa dihubungi." }[res.status] || "";
  banner("error", `<b>${esc(action)} gagal.</b> <span class="code">${esc(res.status)} ${esc(j.code || "")}</span>${esc(j.message || "")}${details ? `<ul>${details}</ul>` : ""}${hint ? `<div>${esc(hint)}</div>` : ""}`);
}
function banner(kind, html) {
  const el = $("#banner");
  el.className = `banner ${kind}`; el.innerHTML = html; el.hidden = false;
}
const clearBanner = () => { $("#banner").hidden = true; };

// ---------- Penutupan ----------
async function loadClosure() {
  const res = await api("GET", `${base()}/closure`);
  if (res.status === 200) { state.closure = res.json; state.closureError = null; }
  else { state.closure = null; state.closureError = res; }
  renderClosure();
}

function renderClosure() {
  const el = $("#panel-closure");
  const c = state.closure;
  if (!c) {
    const r = state.closureError;
    const notCreated = r && r.status === 404 && r.json?.code === "CLOSURE_NOT_FOUND";
    el.innerHTML = `<div class="panel"><h2>${notCreated ? "Closure belum dibuat" : "Data penutupan tidak bisa ditampilkan"}</h2>
      <p class="empty">${notCreated ? "Buat closure untuk memulai checklist closing proyek ini. Tanggal kontrak selesai boleh dikosongkan (dipakai tanggal target dari D-1)." : r ? esc(`${r.status} ${r.json?.code || ""}: ${r.json?.message || ""}`) : "Memuat…"}</p>
      ${notCreated ? `<div class="next" style="margin-top:14px"><label>Tanggal kontrak selesai<input type="date" id="contract-end"></label><button class="btn primary" id="create-closure">Buat closure</button></div>` : ""}</div>`;
    if (r && !notCreated) showError(r, "Memuat penutupan");
    return;
  }
  const idx = ORDER.indexOf(c.status);
  const closed = c.status === "closed";
  const steps = ORDER.slice(1).map((s, i) => {
    const pos = i + 1;
    const cls = pos <= idx ? "done" : pos === idx + 1 ? "now" : "";
    const when = s === "handed_over" ? fmtDate(c.handoverDate) : s === "closed" ? fmtDate(c.closedAt) : "";
    return `<li class="${cls} ${s === "closed" ? "final" : ""}" ${pos === idx ? 'aria-current="step"' : ""}><div class="dot">${pos <= idx ? "✓" : pos}</div><div class="name">${STATUS_LABEL[s]}</div><div class="when">${esc(when)}</div></li>`;
  }).join("");

  const next = ORDER[idx + 1];
  const nextBlock = closed
    ? `<p class="empty">Proyek sudah ditutup${c.closedAt ? ` pada ${esc(fmtDateTime(c.closedAt))}` : ""}. Checklist tidak bisa diubah lagi.</p>`
    : `<div class="next">
        ${next === "handed_over" ? `<label>Tanggal serah terima<input type="date" id="handover"></label>` : ""}
        <button class="btn primary" id="advance" data-target="${next}">Ubah status ke ${STATUS_LABEL[next].toLowerCase()}</button>
      </div>
      <p class="hint" style="margin:10px 0 0">${next === "ready_to_close" ? "Semua item checklist harus selesai dan UAT disetujui klien." : next === "handed_over" ? "Tanggal serah terima wajib diisi." : "Perubahan status hanya boleh satu langkah ke depan."}</p>`;

  const items = c.checklist.map((it) => {
    const uat = it.category === "uat_approval";
    const sub = it.done && it.doneAt ? `Selesai ${fmtDateTime(it.doneAt)}` : uat ? `Status: ${UAT_LABEL[c.uatStatus] || c.uatStatus}` : "";
    const controls = uat
      ? `<button class="btn small" data-uat="approved" ${closed ? "disabled" : ""}>Disetujui klien</button><button class="btn small" data-uat="revision" ${closed ? "disabled" : ""}>Perlu revisi</button>`
      : `<span class="chip">${esc(CATEGORY_LABEL[it.category] || it.category)}</span>`;
    return `<li>
      <button class="check" data-code="${esc(it.itemCode)}" data-done="${it.done}" aria-pressed="${it.done}" aria-label="${esc(it.label)}" ${closed || uat ? "disabled" : ""}>${it.done ? "✓" : ""}</button>
      <div><div class="label">${esc(it.label)}</div><div class="sub">${esc(it.itemCode)}${sub ? " · " + esc(sub) : ""}</div></div>
      <div class="side">${controls}</div></li>`;
  }).join("");

  el.innerHTML = `
    <div class="panel">
      <h2>Status penutupan</h2>
      <p class="hint">${c.status ? "Status sekarang: " + STATUS_LABEL[c.status] : "Belum ada status. Lengkapi checklist dulu."}</p>
      <ol class="track" aria-label="Jalur status penutupan">${steps}</ol>
    </div>
    <div class="panel">
      <h2>Langkah berikutnya</h2>
      ${nextBlock}
    </div>
    <div class="panel">
      <h2>Checklist closing</h2>
      <dl class="facts">
        <div><dt>Closure</dt><dd>${esc(c.closureId)}</dd></div>
        <div><dt>Kontrak berakhir</dt><dd>${esc(fmtDate(c.contractEndDate))}</dd></div>
        <div><dt>Checklist selesai paling lambat</dt><dd>${esc(fmtDate(c.checklistTargetDate))}</dd></div>
        <div><dt>UAT</dt><dd>${esc(UAT_LABEL[c.uatStatus] || c.uatStatus)}</dd></div>
      </dl>
      <div class="meter"><div class="bar-track"><div class="bar-fill" style="width:${Number(c.checklistProgress)}%"></div></div><strong>${Number(c.checklistProgress)}%</strong></div>
      <ul class="items">${items}</ul>
    </div>`;
}

async function toggleItem(code, done) {
  clearBanner();
  const res = await api("PATCH", `${base()}/closure/checklist/${code}`, { done });
  if (res.status !== 200) showError(res, "Mengubah checklist");
  await loadClosure();
}
async function setUat(result) {
  clearBanner();
  const body = result === "approved" ? { done: true, uatResult: "approved", evidenceNote: "Persetujuan UAT dicatat manual oleh PM" } : { done: false, uatResult: "revision" };
  const res = await api("PATCH", `${base()}/closure/checklist/UAT-01`, body);
  if (res.status !== 200) showError(res, "Mencatat UAT");
  await loadClosure();
}
async function createClosure() {
  clearBanner();
  const end = $("#contract-end")?.value;
  const res = await api("POST", `${base()}/closure`, end ? { contractEndDate: end } : undefined);
  if (res.status === 201) banner("ok", `<b>Closure ${esc(res.json.closureId)} dibuat.</b>`);
  else showError(res, "Membuat closure");
  await loadClosure();
}
async function advance(target) {
  clearBanner();
  const body = { targetStatus: target };
  const handover = $("#handover")?.value;
  if (handover) body.handoverDate = handover;
  const res = await api("PATCH", `${base()}/closure/status`, body);
  if (res.status === 200) banner("ok", `<b>Status diubah ke ${esc(STATUS_LABEL[target].toLowerCase())}.</b>`);
  else showError(res, "Mengubah status");
  await loadClosure();
}

// ---------- Laporan bulanan ----------
async function loadReport() {
  const res = await api("GET", `${base()}/monthly-reports/${state.period}`);
  if (res.status === 200) { state.report = res.json; state.reportError = null; }
  else { state.report = null; state.reportError = res; if (state.tab === "report" && state.view === "detail") showError(res, "Memuat laporan"); }
  renderReport();
}
const levelChip = (l) => `<span class="chip ${l === "HIGH" ? "bad" : l === "MEDIUM" ? "warn" : ""}">${esc(l)}</span>`;
const statusChip = (s) => `<span class="chip ${s === "CLOSED" ? "ok" : s === "OPEN" ? "warn" : "info"}">${esc(s)}</span>`;

function renderReport() {
  const el = $("#panel-report");
  const r = state.report;
  const picker = `<div class="toolbar"><label>Periode<select id="period">${PERIODS.map((p) => `<option ${p === state.period ? "selected" : ""}>${p}</option>`).join("")}</select></label></div>`;
  if (!r) {
    const e = state.reportError;
    el.innerHTML = picker + `<div class="panel"><h2>${e?.json?.code === "REPORT_NOT_FOUND" ? "Belum ada laporan untuk periode ini" : "Laporan tidak bisa ditampilkan"}</h2><p class="empty">${e ? esc(e.json?.message || "") : "Memuat…"}</p></div>`;
    return;
  }
  const rows = (arr) => arr.length ? `<ul class="list">${arr.map((i) => `<li><span>${esc(i.title)}</span><span>${levelChip(i.level)} ${statusChip(i.status)}</span></li>`).join("")}</ul>` : `<p class="empty">Tidak ada data.</p>`;
  el.innerHTML = picker + `
    <div class="panel">
      <h2>Laporan ${esc(r.period)} <span class="chip ${r.status === "approved" ? "ok" : "info"}">${esc(r.status)}</span></h2>
      <dl class="facts">
        <div><dt>ID laporan</dt><dd>${esc(r.reportId)}</dd></div>
        <div><dt>Periode</dt><dd>${esc(fmtDate(r.periodStart))} sampai ${esc(fmtDate(r.periodEnd))}</dd></div>
        <div><dt>Siap dilaporkan paling lambat</dt><dd>${esc(fmtDate(r.readyTarget))}</dd></div>
        ${r.approvedAt ? `<div><dt>Disetujui</dt><dd>${esc(fmtDateTime(r.approvedAt))} oleh ${esc(r.approvedBy)}</dd></div>` : ""}
      </dl>
    </div>
    <div class="cols">
      <div class="panel"><h2>Pencapaian</h2>${r.achievements.length ? `<ul class="plain">${r.achievements.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>` : `<p class="empty">Tidak ada data.</p>`}
        <h2 style="margin-top:18px">Rencana berikutnya</h2><p style="margin:0">${esc(r.nextPlan || "Belum diisi.")}</p></div>
      <div class="panel"><h2>Progres, tugas, milestone, resource</h2>
        <p class="empty">Belum terhubung. Progres dan tugas menunggu API E-4. Milestone dan resource menunggu E-3. Progres sekarang ${r.progressPercent === null ? "kosong (null)" : esc(r.progressPercent) + "%"}.</p></div>
      <div class="panel"><h2>Risiko</h2>${rows(r.risks)}</div>
      <div class="panel"><h2>Isu</h2>${rows(r.issues)}</div>
    </div>`;
}

// ---------- Log ----------
function renderLog() {
  $("#log-count").textContent = `(${state.log.length})`;
  $("#log").innerHTML = state.log.map((l) => `<li><span>${l.time.toLocaleTimeString("id-ID", { hour12: false })}</span><span>${esc(l.method)}</span><span>${esc(l.path)}</span><span class="s${String(l.status)[0]}">${l.status || "gagal"}</span></li>`).join("");
}

// ---------- Dasbor proyek ----------
const ICONS = {
  none: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  running: '<svg viewBox="0 0 24 24"><path d="M4 7h10M4 12h16M4 17h7"/><path d="M17 5l2 2-2 2"/></svg>',
  closing: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  closed: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/></svg>',
};

// Mengelompokkan hasil GET closure menjadi satu baris pada tabel.
function classify(res) {
  const j = res.json || {};
  if (res.status === 200) {
    const st = res.json.status;
    if (st === "closed") return { key: "closed", label: STATUS_LABEL.closed, tone: "ok" };
    if (st) return { key: "closing", label: STATUS_LABEL[st], tone: "warn" };
    return { key: "running", label: "Checklist berjalan", tone: "info" };
  }
  if (res.status === 404 && j.code === "CLOSURE_NOT_FOUND") return { key: "none", label: "Belum dibuat", tone: "" };
  const text = { 401: "Perlu masuk", 403: "Akses ditolak", 404: "Proyek tidak dikenal D-1", 503: "Layanan tidak tersedia" }[res.status] || "Tidak bisa dimuat";
  return { key: "error", label: text, tone: "bad" };
}

async function loadRows() {
  state.rowsLoaded = false;
  renderDashboard();
  state.rows = await Promise.all(PROJECTS.map(async (p) => {
    const res = await api("GET", `/projects/${p.id}/closure`);
    return { project: p, res, kind: classify(res) };
  }));
  state.rowsLoaded = true;
  renderDashboard();
}

function renderDashboard() {
  const count = (k) => state.rows.filter((r) => r.kind.key === k).length;
  const cards = [
    ["none", "Belum dibuat", "Closure belum dibuat", count("none")],
    ["running", "Checklist berjalan", "Lengkapi checklist closing", count("running")],
    ["closing", "Proses penutupan", "Siap ditutup sampai serah terima", count("closing")],
    ["closed", "Ditutup", "Penutupan selesai", count("closed")],
  ];
  $("#cards").innerHTML = cards.map(([k, t, h, n]) => `
    <div class="card ${k}"><div class="t">${t}</div><div class="ic">${ICONS[k]}</div>
      <div class="n">${state.rowsLoaded ? n : "-"}<small>proyek</small></div><div class="h">${h}</div></div>`).join("");

  const q = state.search.trim().toLowerCase();
  const shown = state.rows.filter((r) =>
    (!state.filter || r.kind.key === state.filter) &&
    (!q || r.project.name.toLowerCase().includes(q) || r.project.code.toLowerCase().includes(q)));
  $("#count").textContent = `${shown.length} proyek`;

  const allNeedLogin = state.rowsLoaded && state.rows.length > 0 && state.rows.every((r) => r.res.status === 401);
  const loginBtns = USERS.filter((u) => u.token).map((u) => `<button class="btn small" data-login="${esc(u.token)}">${esc(u.label)}</button>`).join(" ");
  const notice = allNeedLogin ? `<tr><td colspan="6" style="padding:0"><div class="notice"><p><b>Kamu belum masuk.</b> Pilih akun untuk melihat data proyek:</p><p class="login-row">${loginBtns}</p></div></td></tr>` : "";
  const body = !state.rowsLoaded
    ? `<tr><td colspan="6" class="empty">Memuat proyek…</td></tr>`
    : shown.length
      ? shown.map((r) => {
          const c = r.res.status === 200 ? r.res.json : null;
          return `<tr class="${r.kind.key === "error" ? "muted" : ""}">
            <td class="code">${esc(r.project.code)}</td>
            <td>${esc(r.project.name)}${c ? `<span class="sub">${esc(c.closureId)}</span>` : ""}</td>
            <td><span class="chip ${r.kind.tone}">${esc(r.kind.label)}</span></td>
            <td>${c ? `<div class="mini"><div class="bar-track"><div class="bar-fill" style="width:${Number(c.checklistProgress)}%"></div></div><span>${Number(c.checklistProgress)}%</span></div>` : "-"}</td>
            <td>${c ? esc(fmtDate(c.contractEndDate)) : "-"}</td>
            <td class="act"><button class="btn small" data-open="${esc(r.project.id)}">Buka</button></td></tr>`;
        }).join("")
      : `<tr><td colspan="6" class="empty">Tidak ada proyek yang cocok dengan pencarian atau filter.</td></tr>`;
  $("#rows").innerHTML = notice + body;
}

// ---------- Tampilan: dasbor atau rincian proyek ----------
function renderCrumbs() {
  const root = "Pelaporan dan penutupan";
  const p = projectOf(state.projectId);
  const parts = state.view === "dashboard"
    ? [root, "<b>Dasbor proyek</b>"]
    : [root, "Dasbor proyek", esc(p?.name ?? ""), `<b>${state.tab === "report" ? "Laporan bulanan" : "Penutupan"}</b>`];
  $("#crumbs").innerHTML = parts.join('<span class="sep">&rsaquo;</span>');
}

function renderAccount() {
  const u = currentUser();
  const hasToken = Boolean(u.token);
  $("#avatar").textContent = hasToken ? (u.name || "?").split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase() : "?";
  $("#who-name").textContent = hasToken ? u.name : "Belum masuk";
  $("#who-role").textContent = hasToken ? (ROLE_LABEL[u.roleCode] || u.position || u.roleCode) : "Pilih akun di bawah";
  $("#user").value = state.token;
}

async function renderSources() {
  try {
    const list = await (await fetch("/demo/sources")).json();
    $("#sources").innerHTML = list.map((s) => `<li><span class="dot ${esc(s.mode)}"></span><span>${esc(s.name)}</span><span>${esc(s.mode)}</span></li>`).join("");
  } catch { $("#sources").innerHTML = ""; }
}

function show(view, tab) {
  clearBanner();
  state.view = view;
  if (tab) state.tab = tab;
  $("#view-dashboard").hidden = view !== "dashboard";
  $("#view-detail").hidden = view !== "detail";
  for (const t of ["closure", "report"]) {
    $(`#tab-${t}`).setAttribute("aria-selected", String(t === state.tab));
    $(`#panel-${t}`).hidden = t !== state.tab;
  }
  const navKey = view === "dashboard" ? "dashboard" : state.tab;
  for (const n of document.querySelectorAll(".nav")) {
    if (n.dataset.view === navKey) n.setAttribute("aria-current", "page"); else n.removeAttribute("aria-current");
  }
  if (view === "detail") {
    const p = projectOf(state.projectId);
    $("#project").value = state.projectId;
    $("#detail-title").textContent = state.tab === "report" ? "Laporan bulanan" : "Penutupan proyek";
    $("#detail-sub").textContent = p ? `${p.name} (${p.code})` : "";
    loadClosure();
    if (state.tab === "report") loadReport();
  } else {
    loadRows();
  }
  renderCrumbs();
}

async function reloadAll() {
  clearBanner();
  renderAccount();
  if (state.view === "dashboard") return loadRows();
  await loadClosure();
  if (state.tab === "report") await loadReport();
}

// ---------- Interaksi ----------
$("#project").innerHTML = PROJECTS.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.code)})</option>`).join("");
$("#user").innerHTML = USERS.map((u) => `<option value="${esc(u.token)}">${esc(u.label)}</option>`).join("");
$("#project").addEventListener("change", (e) => { state.projectId = e.target.value; show("detail"); });
$("#user").addEventListener("change", (e) => { state.token = e.target.value; reloadAll(); });
$("#logout").addEventListener("click", () => { state.token = ""; reloadAll(); });
$("#refresh").addEventListener("click", () => loadRows());
$("#back").addEventListener("click", () => show("dashboard"));
$("#search").addEventListener("input", (e) => { state.search = e.target.value; renderDashboard(); });
$("#status-filter").addEventListener("change", (e) => { state.filter = e.target.value; renderDashboard(); });
$("#rows").addEventListener("click", (e) => {
  const login = e.target.closest("[data-login]");
  if (login) { state.token = login.dataset.login; return reloadAll(); }
  const open = e.target.closest("[data-open]");
  if (open) { state.projectId = open.dataset.open; show("detail", "closure"); }
});
document.querySelector(".side-nav").addEventListener("click", (e) => {
  const n = e.target.closest(".nav");
  if (!n) return;
  if (n.dataset.view === "dashboard") show("dashboard"); else show("detail", n.dataset.view);
});
$("#tab-closure").addEventListener("click", () => show("detail", "closure"));
$("#tab-report").addEventListener("click", () => show("detail", "report"));
$("#panel-report").addEventListener("change", (e) => { if (e.target.id === "period") { state.period = e.target.value; clearBanner(); loadReport(); } });
$("#panel-closure").addEventListener("click", (e) => {
  const check = e.target.closest(".check");
  if (check) return toggleItem(check.dataset.code, check.dataset.done !== "true");
  const uat = e.target.closest("[data-uat]");
  if (uat) return setUat(uat.dataset.uat);
  if (e.target.closest("#create-closure")) return createClosure();
  const adv = e.target.closest("#advance");
  if (adv) return advance(adv.dataset.target);
});

renderLog();
renderAccount();
renderSources();
show("dashboard");
