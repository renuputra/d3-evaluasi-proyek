// Membuat paket bukti tugas minggu 9 dengan MENJALANKAN aplikasi sungguhan (mock F-1, D-1, E-5; SQLite sementara).
// Pakai: npm run bukti:w9   -> berkas di bukti/minggu9/. Semua token ditulis "Bearer ***" (token contoh fiktif).
import { mkdirSync, writeFileSync, rmSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { createMockSources } from "../src/mock-sources.js";
import { createApp } from "../src/app.js";
import { createSources } from "../src/sources.js";
import { createSqliteStore } from "../src/sqlite-store.js";
import { tokenOf, accounts } from "../src/demo-tokens.js";
import { nowWib } from "../src/clock.js";
import { SERVICE } from "../src/audit.js";

const OUT = process.argv[2] ?? "bukti/minggu9";
mkdirSync(OUT, { recursive: true });
const A = "01924b1e-7f32-7a81-9b12-45e8a1234567";
const B = "01924b1e-7f32-7a81-9b12-45e8a1234568";
const listen = (app) => new Promise((r) => { const s = app.listen(0, () => r(s)); });
const who = (alias) => { const a = accounts.find((x) => x.alias === alias); return `${a.name} (${a.roleCode}, ${a.status})`; };
const sh = (c) => { try { return execSync(c, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return "(tidak tersedia: bukan repo git)"; } };
const stamp = nowWib();
const header = (title) => `# ${title}\n\n- Dibuat: ${stamp} (WIB, jam server)\n- Aplikasi: ${SERVICE.name} v${SERVICE.version}; commit: ${sh("git rev-parse HEAD")}\n- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara\n- Token disamarkan; semua data fiktif\n\n`;

const file = join(mkdtempSync(join(tmpdir(), "d3-bukti-")), "d3.sqlite");
let failAudit = false;
const hooks = { beforeAuditWrite: () => { if (failAudit) throw new Error("simulasi: penulisan audit gagal"); } };
let store, mock, app, base, logs;

async function boot() {
  logs = [];
  store = createSqliteStore(file, { hooks });
  mock = await listen(createMockSources());
  const mu = `http://localhost:${mock.address().port}`;
  app = await listen(createApp({ sources: createSources({ f1BaseUrl: mu, d1BaseUrl: mu, e5BaseUrl: mu, timeoutMs: 800 }), store, accessLog: (e) => logs.push(e) }));
  base = `http://localhost:${app.address().port}/api/v1`;
}
function stop() { for (const s of [app, mock]) { s.closeAllConnections(); s.close(); } store.close(); }

let md = "";
const json = (x) => "```json\n" + JSON.stringify(x, null, 2) + "\n```\n";
async function rec(label, method, path, { token = "token-contoh-pm", body, requestId } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${tokenOf(token)}` }), ...(body && { "Content-Type": "application/json" }), ...(requestId && { "X-Request-Id": requestId }) },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  md += `### ${label}\n\n\`\`\`\n${method} /api/v1${path}\nAuthorization: ${token ? `Bearer *** (${who(token)})` : "(tidak ada)"}\n${requestId ? `X-Request-Id: ${requestId}\n` : ""}\`\`\`\n${body ? "Isi permintaan:\n" + json(body) : ""}\nRespons **HTTP ${res.status}**, header X-Request-Id: \`${res.headers.get("x-request-id")}\`\n${data ? json(data) : ""}\n`;
  return { status: res.status, json: data, requestId: res.headers.get("x-request-id") };
}
const note = (t) => { md += `${t}\n\n`; };
const save = (name, title) => { writeFileSync(join(OUT, name), header(title) + md); md = ""; };
const closureView = async (id, label) => { const r = await rec(label, "GET", `/projects/${id}/closure`); return r.json; };
const auditList = async (id, label, q = "") => (await rec(label, "GET", `/projects/${id}/audit-events${q}`)).json;

await boot();

// ---- Rangkaian 1: perubahan checklist (TC-01, AU-01)
note("Kasus: TC-01 (BR-01 berhasil), AU-01. Aktor: Dwi Contoh (PM proyek A). Objek: item FD-01 pada closure CLS-2026-0001.");
const b1 = await closureView(A, "Sebelum tindakan: GET closure proyek A");
note(`Nilai awal: FD-01 selesai = ${b1.checklist.find((i) => i.itemCode === "FD-01").done}; checklistProgress = ${b1.checklistProgress}.`);
const c1 = await rec("Tindakan: centang FD-01 (X-Request-Id dikirim PM)", "PATCH", `/projects/${A}/closure/checklist/FD-01`, { body: { done: true, evidenceNote: "Deliverable final diterima klien" }, requestId: "REQ-W9-AU01" });
const a1 = await closureView(A, "Sesudah tindakan: GET closure proyek A");
note(`Nilai akhir: FD-01 selesai = ${a1.checklist.find((i) => i.itemCode === "FD-01").done}; checklistProgress = ${a1.checklistProgress}.`);
const l1 = await auditList(A, "Catatan audit: GET audit-events proyek A");
const ev1 = l1.items.find((e) => e.requestId === "REQ-W9-AU01");
note(`Pencocokan: requestId permintaan = respons = audit (\`${c1.requestId}\` = \`${ev1.requestId}\`); actorId audit = updatedBy respons (${ev1.actorId === c1.json.updatedBy}); waktu audit = doneAt respons (${ev1.occurredAt === c1.json.doneAt}); eventId = \`${ev1.eventId}\`.`);
save("W9-B02-rangkaian-1-checklist.md", "Rangkaian bukti perubahan 1: pembaruan checklist (TC-01, AU-01)");

// ---- Rangkaian 2: perubahan status sampai closed (TC-04, TC-07, AU-02)
note("Kasus: TC-04 dan TC-07 (BR-02 dan BR-03 berhasil), AU-02. Aktor: Dwi Contoh. Objek: closure CLS-2026-0001 (proyek A).");
for (const c of ["DOC-01", "HND-01", "CLS-01"]) await rec(`Persiapan: centang ${c}`, "PATCH", `/projects/${A}/closure/checklist/${c}`, { body: { done: true } });
await rec("Persiapan: UAT disetujui klien (dicatat PM)", "PATCH", `/projects/${A}/closure/checklist/UAT-01`, { body: { done: true, uatResult: "approved" } });
const b2 = await closureView(A, "Sebelum tindakan: GET closure proyek A");
note(`Nilai awal: status = ${b2.status}; progress = ${b2.checklistProgress}.`);
let last;
for (const [t, extra, rid] of [["ready_to_close", {}, "REQ-W9-AU02-1"], ["approved", {}, "REQ-W9-AU02-2"], ["handed_over", { handoverDate: "2026-12-01", note: "Serah terima dokumen dan deliverable" }, "REQ-W9-AU02-3"], ["closed", {}, "REQ-W9-AU02-4"]]) {
  last = await rec(`Tindakan: ubah status menjadi ${t}`, "PATCH", `/projects/${A}/closure/status`, { body: { targetStatus: t, ...extra }, requestId: rid });
}
const a2 = await closureView(A, "Sesudah tindakan: GET closure proyek A");
note(`Nilai akhir: status = ${a2.status}; closedAt = ${a2.closedAt}.`);
const l2 = await auditList(A, "Catatan audit: GET audit-events (filter perubahan status)", "?action=closure.status_changed");
note(`Pencocokan: ${l2.items.map((e) => `${e.before.status ?? "null"} -> ${e.after.status} [${e.requestId}]`).join("; ")}. closedAt pada audit = closedAt respons (${l2.items.at(-1).after.closedAt === last.json.closedAt}).`);
save("W9-B03-rangkaian-2-status-closed.md", "Rangkaian bukti perubahan 2: status closure sampai closed (TC-04, TC-07, AU-02)");

// ---- AU-03 penolakan
note("Kasus: TC-02 dan TC-05 (pola yang sama) serta AU-03 pada proyek B (checklist 3 dari 5). Pemeriksaan: data dan audit sama sebelum dan sesudah penolakan.");
const closB1 = await closureView(B, "Sebelum: GET closure proyek B");
const audB1 = await auditList(B, "Sebelum: GET audit proyek B");
await rec("Penolakan 1: PM lain (Sari) mencentang item proyek B", "PATCH", `/projects/${B}/closure/checklist/HND-01`, { token: "token-contoh-pm-lain", body: { done: true }, requestId: "REQ-W9-AU03-403" });
await rec("Penolakan 2: Dwi meminta ready_to_close padahal checklist belum lengkap", "PATCH", `/projects/${B}/closure/status`, { body: { targetStatus: "ready_to_close" }, requestId: "REQ-W9-AU03-409" });
await rec("Penolakan 3: tanpa token", "PATCH", `/projects/${B}/closure/status`, { token: null, body: { targetStatus: "ready_to_close" }, requestId: "REQ-W9-AU03-401" });
const closB2 = await closureView(B, "Sesudah: GET closure proyek B");
const audB2 = await auditList(B, "Sesudah: GET audit proyek B");
note(`Hasil: data closure sama = ${JSON.stringify(closB1) === JSON.stringify(closB2)}; jumlah audit sebelum/sesudah = ${audB1.total}/${audB2.total} (tidak ada audit sukses palsu).`);
note("Log akses (penolakan tercatat di sini, bukan di audit):\n" + json(logs.filter((l) => l.requestId.startsWith("REQ-W9-AU03"))));
save("W9-B04-penolakan-AU03.md", "Penolakan tidak mengubah data dan tidak membuat audit sukses (AU-03)");

// ---- AU-04 restart dan akses
const idsBefore = (await (await fetch(`${base}/projects/${A}/audit-events`, { headers: { Authorization: `Bearer ${tokenOf("token-contoh-pm")}` } })).json()).items.map((e) => e.eventId);
stop();
await boot();
note(`Kasus: AU-04. Server dimatikan dan dinyalakan lagi (berkas SQLite sama). Peristiwa audit proyek A sebelum restart: ${idsBefore.length}.`);
const lr = await auditList(A, "Setelah restart: GET audit-events proyek A");
note(`Pencocokan: eventId sama persis dengan sebelum restart = ${JSON.stringify(lr.items.map((e) => e.eventId)) === JSON.stringify(idsBefore)}.`);
await rec("Akses: PM lain membaca audit proyek A", "GET", `/projects/${A}/audit-events`, { token: "token-contoh-pm-lain" });
await rec("Akses: tenaga ahli membaca audit proyek A", "GET", `/projects/${A}/audit-events`, { token: "token-contoh-tenaga-ahli" });
await rec("Akses: tanpa token", "GET", `/projects/${A}/audit-events`, { token: null });
for (const m of ["PATCH", "DELETE"]) await rec(`Ubah/hapus lewat API: ${m} audit-events`, m, `/projects/${A}/audit-events`, { body: m === "PATCH" ? {} : undefined });
const { DatabaseSync } = await import("node:sqlite");
const db = new DatabaseSync(file);
const trig = (sql) => { try { db.exec(sql); return "BERHASIL (tidak seharusnya)"; } catch (e) { return `ditolak: ${e.message}`; } };
note("Ubah/hapus langsung pada berkas database (trigger append-only):\n```\nUPDATE audit_events SET actor_id = 'x'  -> " + trig("UPDATE audit_events SET actor_id = 'x'") + "\nDELETE FROM audit_events               -> " + trig("DELETE FROM audit_events") + "\nSELECT COUNT(*) FROM audit_events       -> " + db.prepare("SELECT COUNT(*) AS n FROM audit_events").get().n + "\n```");
db.close();
save("W9-B05-restart-akses-AU04.md", "Audit tetap ada setelah restart, hak baca, dan ubah/hapus ditolak (AU-04)");

// ---- AU-05 kegagalan audit
note("Kasus: AU-05. Kegagalan penulisan audit disimulasikan (hook beforeAuditWrite melempar galat di dalam transaksi). Kebijakan: rollback, perubahan bisnis dibatalkan; PM mengulang permintaan setelah pulih.");
const preFail = await closureView(B, "Sebelum: GET closure proyek B");
const preAud = await auditList(B, "Sebelum: GET audit proyek B");
failAudit = true;
const rf = await rec("Tindakan saat penulisan audit gagal: centang HND-01 pada proyek B", "PATCH", `/projects/${B}/closure/checklist/HND-01`, { body: { done: true }, requestId: "REQ-W9-AU05-gagal" });
failAudit = false;
const postFail = await closureView(B, "Sesudah kegagalan: GET closure proyek B");
const postAud = await auditList(B, "Sesudah kegagalan: GET audit proyek B");
note(`Hasil: HTTP ${rf.status}; data sama seperti sebelum = ${JSON.stringify(preFail) === JSON.stringify(postFail)}; audit ${preAud.total} -> ${postAud.total}.`);
const rr = await rec("Pemulihan: permintaan yang sama diulang", "PATCH", `/projects/${B}/closure/checklist/HND-01`, { body: { done: true }, requestId: "REQ-W9-AU05-ulang" });
const finalAud = await auditList(B, "Sesudah pemulihan: GET audit proyek B");
note(`Hasil pemulihan: HTTP ${rr.status}; audit ${postAud.total} -> ${finalAud.total}. Batasan: simulasi memakai hook uji, bukan kegagalan disk sungguhan.`);
save("W9-B06-kegagalan-audit-AU05.md", "Kegagalan penulisan audit: perubahan dibatalkan (AU-05)");

// ---- AU-06 retry
note("Kasus: AU-06 pada proyek B (HND-01 sudah selesai dari pemulihan AU-05). Permintaan yang sama dikirim ulang; jam server berjalan antara dua permintaan.");
const first = await rec("Ulang 1: centang HND-01 lagi (isi sama)", "PATCH", `/projects/${B}/closure/checklist/HND-01`, { body: { done: true }, requestId: "REQ-W9-AU06-a" });
await new Promise((r) => setTimeout(r, 1100));
const second = await rec("Ulang 2: centang HND-01 lagi, 1 detik kemudian", "PATCH", `/projects/${B}/closure/checklist/HND-01`, { body: { done: true }, requestId: "REQ-W9-AU06-b" });
const aud6 = await auditList(B, "Audit sesudah dua pengulangan");
note(`Hasil: doneAt sama = ${first.json.doneAt === second.json.doneAt} (${first.json.doneAt}); jumlah audit = ${aud6.total} (tidak bertambah).`);
save("W9-B07-ulang-permintaan-AU06.md", "Permintaan diulang tidak menggandakan perubahan maupun audit (AU-06)");

// ---- Temuan terbuka BUG-W9-02: checklist masih bisa dibatalkan setelah status ready_to_close
note("Temuan terbuka BUG-W9-02 (belum diperbaiki; menunggu keputusan aturan). Proyek B dilengkapi lalu dinaikkan ke ready_to_close, kemudian satu item dibatalkan.");
await rec("Persiapan: UAT disetujui", "PATCH", `/projects/${B}/closure/checklist/UAT-01`, { body: { done: true, uatResult: "approved" } });
await rec("Persiapan: ready_to_close", "PATCH", `/projects/${B}/closure/status`, { body: { targetStatus: "ready_to_close" } });
const bug = await rec("Pembatalan item FD-01 setelah ready_to_close (seharusnya ditolak atau menurunkan status)", "PATCH", `/projects/${B}/closure/checklist/FD-01`, { body: { done: false }, requestId: "REQ-W9-BUG02" });
const gb = await closureView(B, "Keadaan akhir proyek B");
note(`Hasil: HTTP ${bug.status}; status = ${gb.status} tetapi checklistProgress = ${gb.checklistProgress} (aturan BR-02 mensyaratkan 100 untuk ready_to_close).`);
save("W9-B10-temuan-terbuka-BUG-W9-02.md", "Temuan terbuka: checklist dapat dibatalkan setelah ready_to_close (BUG-W9-02)");

writeFileSync(join(OUT, "W9-B08-audit-lengkap.json"), JSON.stringify({ proyekA: await (await fetch(`${base}/projects/${A}/audit-events`, { headers: { Authorization: `Bearer ${tokenOf("token-contoh-pm")}` } })).json(), proyekB: await (await fetch(`${base}/projects/${B}/audit-events`, { headers: { Authorization: `Bearer ${tokenOf("token-contoh-pm")}` } })).json() }, null, 2));
stop();
rmSync(file, { force: true });
console.log(`Paket bukti ditulis ke ${OUT}/`);
