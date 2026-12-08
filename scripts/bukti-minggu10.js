// Bukti tugas minggu 10 (integrasi domain): menjalankan skenario terhadap D-3 yang SEDANG BERJALAN
// dan memanggil produsen (D-1, E-5) langsung untuk mencocokkan hasilnya.
// Pakai:  1) nyalakan E-5, D-1, lalu D-3 (npm run start:e5)
//         2) node --env-file=.env scripts/bukti-minggu10.js [--tulis] [--label sebelum|sesudah] [--out bukti/minggu10]
// Mode (nyata/mock) dibaca dari GET /demo/sources, jadi label pada bukti mengikuti keadaan sebenarnya.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { createMockSources } from "../src/mock-sources.js";
import { createApp } from "../src/app.js";
import { createSources, parseProjectMap } from "../src/sources.js";
import { createStore } from "../src/store.js";
import { tokenOf, accounts } from "../src/demo-tokens.js";
import { nowWib } from "../src/clock.js";
import { SERVICE } from "../src/audit.js";

const arg = (name) => { const i = process.argv.indexOf(name); return i < 0 ? null : (process.argv[i + 1]?.startsWith("--") ? true : process.argv[i + 1] ?? true); };
const OUT = (typeof arg("--out") === "string" && arg("--out")) || "bukti/minggu10";
const LABEL = typeof arg("--label") === "string" ? arg("--label") : null;
const TULIS = Boolean(arg("--tulis"));
mkdirSync(OUT, { recursive: true });

const env = process.env;
const D3 = env.D3_URL ?? `http://localhost:${env.PORT ?? 3003}`;
const MOCK_URL = `http://localhost:${env.MOCK_PORT ?? 4010}`;
const D1_URL = env.D1_BASE_URL ?? MOCK_URL;
const E5_URL = env.E5_BASE_URL ?? MOCK_URL;
const E5_MAP = parseProjectMap(env.E5_PROJECT_MAP);
const D1_MAP = parseProjectMap(env.D1_PROJECT_MAP);
const A = "01924b1e-7f32-7a81-9b12-45e8a1234567";
const PERIOD = "2026-10";
const stamp = nowWib();
const sh = (c) => { try { return execSync(c, { stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); } catch { return "(tidak tersedia: bukan repo git)"; } };
const who = (alias) => { const a = accounts.find((x) => x.alias === alias); return `${a.name} (${a.roleCode}, ${a.status})`; };
const hostOf = (u) => u.replace(/^https?:\/\//, "");
const json = (x) => "```json\n" + JSON.stringify(x, null, 2) + "\n```\n";
const clip = (x, n = 6000) => { const s = JSON.stringify(x, null, 2); return s.length > n ? s.slice(0, n) + "\n... (dipotong)" : s; };

// ---- mode layanan dari D-3
let sources = [];
try { sources = await (await fetch(`${D3}/demo/sources`)).json(); } catch {
  console.error(`D-3 tidak dapat dihubungi di ${D3}. Nyalakan dulu (npm run start:e5) atau set D3_URL.`); process.exit(1);
}
const modeOf = (n) => sources.find((s) => s.name === n)?.mode ?? "tidak diketahui";
const modes = { "F-1": modeOf("F-1"), "D-1": modeOf("D-1"), "E-5": modeOf("E-5") };
const allReal = (...n) => n.every((x) => modes[x] === "nyata" || modes[x] === "real");
const modeLabel = (n) => (modes[n] === "nyata" || modes[n] === "real" ? "NYATA" : "MOCK");

const header = (title) => `# ${title}\n\n- Dibuat: ${stamp} (WIB, jam komputer penguji)\n- D-3: ${SERVICE.name} v${SERVICE.version} di ${hostOf(D3)}; commit: ${sh("git rev-parse HEAD")}\n- Mode layanan (dari panel Sumber data): F-1 = ${modeLabel("F-1")}, D-1 = ${modeLabel("D-1")} (${hostOf(D1_URL)}), E-5 = ${modeLabel("E-5")} (${hostOf(E5_URL)})\n- Token disamarkan; semua data fiktif\n\n`;

// ---- perekam permintaan
let md = "";
async function rec(label, method, url, { token, auth, body, requestId, show = true } = {}) {
  const authorization = auth ?? (token ? `Bearer ${tokenOf(token)}` : null);
  const res = await fetch(url, {
    method,
    headers: { ...(authorization && { Authorization: authorization }), ...(body && { "Content-Type": "application/json" }), ...(requestId && { "X-Request-Id": requestId }) },
    body: body && JSON.stringify(body),
  }).catch((e) => ({ status: 0, error: e, headers: new Headers(), json: async () => null }));
  const data = await res.json?.().catch(() => null);
  const shownAuth = authorization ? `Bearer *** (${token ? who(token) : "token layanan, disamarkan"})` : "(tidak ada)";
  md += `### ${label}\n\n\`\`\`\n${method} ${url.replace(/^https?:\/\//, "")}\nAuthorization: ${shownAuth}\n${requestId ? `X-Request-Id: ${requestId}\n` : ""}\`\`\`\n${body ? "Isi permintaan:\n" + json(body) : ""}\nRespons **HTTP ${res.status || "tidak ada respons"}**${res.headers.get("x-request-id") ? `, X-Request-Id: \`${res.headers.get("x-request-id")}\`` : ""}\n${show && data ? "```json\n" + clip(data) + "\n```\n" : ""}\n`;
  return { status: res.status, json: data };
}
const note = (t) => { md += `${t}\n\n`; };
const save = (name, title) => { writeFileSync(join(OUT, name), header(title) + md); md = ""; };

// ---- ringkasan (digabung antarjalan: sebelum, sesudah, tulis)
const sumFile = join(OUT, "W10-B00-ringkasan.json");
const summary = existsSync(sumFile) ? JSON.parse(readFileSync(sumFile, "utf8")) : { scenarios: {} };
const setScenario = (id, s) => { summary.scenarios[id] = { ...s, at: stamp, modes: { ...modes } }; };
Object.assign(summary, { generatedAt: stamp, d3Url: D3, version: SERVICE.version, commit: sh("git rev-parse HEAD"), modes, e5Url: hostOf(E5_URL), d1Url: hostOf(D1_URL) });

const d1Id = D1_MAP[A] ?? A;
const e5Id = E5_MAP[A] ?? A;
const e5Auth = env.E5_TOKEN ? `Bearer ${env.E5_TOKEN}` : `Bearer ${tokenOf("token-contoh-pm")}`;
const pmAuth = `Bearer ${tokenOf("token-contoh-pm")}`;

// ================= INT-01: alur berhasil + pencocokan dengan produsen =================
async function control(label) {
  const rep = await rec(`${label}: D-3 membuka laporan bulanan ${PERIOD}`, "GET", `${D3}/api/v1/projects/${A}/monthly-reports/${PERIOD}`, { token: "token-contoh-pm", requestId: `REQ-W10-${label.startsWith("INT-01") ? "INT01" : "SNAP"}` });
  const raw = rep.json ? await rec(`${label}: data mentah dari produsen E-5 (periode yang sama)`, "GET", `${E5_URL}/api/v1/projects/${encodeURIComponent(e5Id)}/control-data?periodStart=${rep.json.periodStart}&periodEnd=${rep.json.periodEnd}`, { auth: e5Auth }) : { status: 0, json: null };
  return { rep, raw };
}
const norm = (it) => `${it.type ?? ""}|${it.id}|${it.title}|${it.level ?? null}|${it.status}`;
function compare(rep, raw) {
  const fromE5 = (raw.json?.riskIssues ?? []).map((i) => ({ type: i.type, id: i.riskIssueId, title: i.title, level: i.impactLevel ?? null, status: i.status }));
  const fromD3 = [...(rep.json?.risks ?? []).map((i) => ({ ...i, type: "RISK" })), ...(rep.json?.issues ?? []).map((i) => ({ ...i, type: "ISSUE" }))];
  const a = new Set(fromE5.map(norm)), b = new Set(fromD3.map(norm));
  const onlyE5 = [...a].filter((x) => !b.has(x)), onlyD3 = [...b].filter((x) => !a.has(x));
  return { fromE5, fromD3, onlyE5, onlyD3, match: onlyE5.length === 0 && onlyD3.length === 0 && fromE5.length === fromD3.length };
}

if (!LABEL) {
  note(`Skenario INT-01 (alur berhasil, proyek A, periode ${PERIOD}). Aktor: ${who("token-contoh-pm")}. Alur: D-1 (proyek dan PM) lalu E-5 (risiko dan isu) lalu laporan bulanan D-3.`);
  await rec("Mode layanan yang dipakai: panel Sumber data D-3", "GET", `${D3}/demo/sources`);
  const d1 = await rec("Produsen D-1: data proyek (rujukan langsung)", "GET", `${D1_URL}/api/v1/projects/${encodeURIComponent(d1Id)}`, { auth: pmAuth });
  const cl = await rec("D-3 memeriksa akses PM (guard memanggil F-1 dan D-1), lalu membaca closure", "GET", `${D3}/api/v1/projects/${A}/closure`, { token: "token-contoh-pm", requestId: "REQ-W10-INT01-closure" });
  const { rep, raw } = await control("INT-01");
  const c = compare(rep, raw);
  note(`Pencocokan D-3 dan E-5: jumlah item E-5 = ${c.fromE5.length}, D-3 (risks + issues) = ${c.fromD3.length}; hanya di E-5: ${c.onlyE5.length}; hanya di D-3: ${c.onlyD3.length}. Id, judul, level (impactLevel), dan status ${c.match ? "COCOK semua" : "TIDAK cocok"}.`);
  if (c.fromE5.length) note("Daftar dari E-5 (setelah pemetaan field):\n" + json(c.fromE5));
  const ok = d1.status === 200 && cl.status === 200 && rep.status === 200 && raw.status === 200 && c.match;
  note(`Hasil INT-01: **${ok ? "Lulus" : "Gagal"}** (D-1 ${d1.status}; closure D-3 ${cl.status}; laporan D-3 ${rep.status}; E-5 ${raw.status}). Titik terakhir: laporan ${PERIOD} proyek A. Bagian kosong karena E-4 dan E-3 belum terhubung: progressPercent = ${rep.json?.progressPercent}, tasksCompleted = ${rep.json?.tasksCompleted?.length ?? "-"}, milestones = ${rep.json?.milestones?.length ?? "-"}.`);
  setScenario("INT-01", { status: ok ? "Lulus" : "Gagal", http: { d1: d1.status, closure: cl.status, report: rep.status, e5: raw.status }, e5Items: c.fromE5.length, d3Items: c.fromD3.length, match: c.match, reportId: rep.json?.reportId, reportStatus: rep.json?.status ?? null, risks: rep.json?.risks?.length ?? null, issues: rep.json?.issues?.length ?? null, progressPercent: rep.json?.progressPercent ?? null, e5GeneratedAt: raw.json?.generatedAt ?? null, items: c.fromE5, d1Status: d1.json?.status ?? null, projectName: d1.json?.projectName ?? d1.json?.name ?? null, projectCode: d1.json?.canonicalCode ?? null, pmEmployeeId: d1.json?.pmEmployeeId ?? null });
  save("W10-B01-INT01-alur-berhasil.md", "INT-01: alur proyek ke laporan, berhasil");

  // ================= INT-02: ditolak dan gagal =================
  note("Skenario INT-02: penolakan sesuai kontrak dan kegagalan dependensi. Data D-3 tidak boleh berubah pada semua kasus ini.");
  const r403 = await rec("INT-02a: PM proyek lain (Sari) membuka laporan proyek A", "GET", `${D3}/api/v1/projects/${A}/monthly-reports/${PERIOD}`, { token: "token-contoh-pm-lain", requestId: "REQ-W10-INT02a" });
  const r401 = await rec("INT-02b: tanpa token", "GET", `${D3}/api/v1/projects/${A}/monthly-reports/${PERIOD}`, { requestId: "REQ-W10-INT02b" });
  const r404 = await rec("INT-02c: proyek yang tidak dikenal D-1", "GET", `${D3}/api/v1/projects/01924b1e-7f32-7a81-9b12-000000000000/closure`, { token: "token-contoh-pm", requestId: "REQ-W10-INT02c" });
  // INT-02d: E-5 tidak dapat dihubungi, memakai instans D-3 sementara di dalam skrip (data dan server utama tidak disentuh)
  const mockF1 = await new Promise((r) => { const s = createMockSources({ employeeMap: parseProjectMap(env.MOCK_F1_EMPLOYEE_MAP) }).listen(0, () => r(s)); });
  const f1u = `http://localhost:${mockF1.address().port}`;
  const probe = await new Promise((r) => { const s = createApp({
    sources: createSources({ f1BaseUrl: f1u, d1BaseUrl: D1_URL, e5BaseUrl: "http://127.0.0.1:9", e5Token: env.E5_TOKEN, e5ProjectMap: E5_MAP, d1ProjectMap: D1_MAP, timeoutMs: 1500 }),
    store: createStore(),
  }).listen(0, () => r(s)); });
  const r503 = await rec("INT-02d: E-5 tidak dapat dihubungi (alamat E-5 sengaja salah pada instans D-3 sementara; D-1 dan F-1 tetap)", "GET", `http://localhost:${probe.address().port}/api/v1/projects/${A}/monthly-reports/${PERIOD}`, { token: "token-contoh-pm", requestId: "REQ-W10-INT02d" });
  for (const s of [probe, mockF1]) { s.closeAllConnections(); s.close(); }
  const okR = r403.status === 403 && r401.status === 401 && r404.status === 404 && r503.status === 503 && r503.json?.code === "DEPENDENCY_UNAVAILABLE";
  note(`Hasil INT-02: **${okR ? "Lulus" : "Gagal"}**: PM lain ${r403.status} (${r403.json?.code}); tanpa token ${r401.status} (${r401.json?.code}); proyek tidak dikenal ${r404.status} (${r404.json?.code}); E-5 mati ${r503.status} (${r503.json?.code}). Harapan: 403, 401, 404, 503.`);
  setScenario("INT-02", { status: okR ? "Lulus" : "Gagal", http: { pmLain: r403.status, tanpaToken: r401.status, proyekTidakDikenal: r404.status, e5Mati: r503.status }, codes: { pmLain: r403.json?.code, tanpaToken: r401.json?.code, proyekTidakDikenal: r404.json?.code, e5Mati: r503.json?.code }, e5MatiMessage: r503.json?.message ?? null });
  save("W10-B02-INT02-ditolak-dan-gagal.md", "INT-02: penolakan dan kegagalan dependensi");
}

// ================= INT-03: perubahan pada sumber (E-5) =================
if (LABEL) {
  const { rep, raw } = await control(`Snapshot ${LABEL}`);
  const c = compare(rep, raw);
  writeFileSync(join(OUT, `W10-B03-INT03-snapshot-${LABEL}.json`), JSON.stringify({ label: LABEL, takenAt: stamp, modes, e5Raw: c.fromE5, d3Report: c.fromD3, http: { report: rep.status, e5: raw.status } }, null, 2));
  note(`Snapshot **${LABEL}**: E-5 = ${c.fromE5.length} item, D-3 = ${c.fromD3.length} item; cocok = ${c.match}.`);
  save(`W10-B03-INT03-snapshot-${LABEL}.md`, `INT-03: snapshot ${LABEL} perubahan sumber`);
  const other = join(OUT, `W10-B03-INT03-snapshot-${LABEL === "sesudah" ? "sebelum" : "sesudah"}.json`);
  if (LABEL === "sesudah" && existsSync(join(OUT, "W10-B03-INT03-snapshot-sebelum.json"))) {
    const before = JSON.parse(readFileSync(join(OUT, "W10-B03-INT03-snapshot-sebelum.json"), "utf8"));
    const after = JSON.parse(readFileSync(join(OUT, "W10-B03-INT03-snapshot-sesudah.json"), "utf8"));
    const key = (arr) => new Map(arr.map((i) => [i.id, norm(i)]));
    const diff = (a, b) => { const A_ = key(a), B_ = key(b); return { ditambah: [...B_.keys()].filter((k) => !A_.has(k)), dihapus: [...A_.keys()].filter((k) => !B_.has(k)), berubah: [...B_.keys()].filter((k) => A_.has(k) && A_.get(k) !== B_.get(k)) }; };
    const dE5 = diff(before.e5Raw, after.e5Raw), dD3 = diff(before.d3Report, after.d3Report);
    const changed = dE5.ditambah.length + dE5.dihapus.length + dE5.berubah.length > 0;
    const same = JSON.stringify(dE5) === JSON.stringify(dD3);
    note(`Pembanding snapshot sebelum (${before.takenAt}) dan sesudah (${after.takenAt}).\n\nPerubahan di E-5 (produsen): ${JSON.stringify(dE5)}\n\nPerubahan di laporan D-3 (konsumen): ${JSON.stringify(dD3)}\n\nSebelum: E-5 ${before.e5Raw.length} item, D-3 ${before.d3Report.length} item. Sesudah: E-5 ${after.e5Raw.length} item, D-3 ${after.d3Report.length} item.`);
    const status = !changed ? "Belum diuji" : same ? "Lulus" : "Gagal";
    note(`Hasil INT-03: **${status}**. ${!changed ? "Tidak ada perubahan di E-5 di antara dua snapshot, jadi pengaruh perubahan sumber belum terbukti. Ubah data di E-5 lalu ulangi --label sesudah." : same ? "Perubahan di E-5 muncul sama persis di laporan D-3 setelah dimuat ulang." : "Perubahan di E-5 tidak sama dengan perubahan di laporan D-3."}`);
    setScenario("INT-03", { status, e5Delta: dE5, d3Delta: dD3, before: { e5: before.e5Raw.length, d3: before.d3Report.length, at: before.takenAt }, after: { e5: after.e5Raw.length, d3: after.d3Report.length, at: after.takenAt } });
    save("W10-B04-INT03-perubahan-sumber.md", "INT-03: pengaruh perubahan data sumber (E-5) pada laporan D-3");
  }
}

// ================= INT-04: perubahan lewat D-3 sampai audit (opsional, --tulis) =================
if (TULIS) {
  note("Skenario INT-04: PM mengubah checklist (D-3 memeriksa F-1 dan D-1), lalu perubahan itu tercatat pada audit. Item FD-01 diubah ke nilai sebaliknya lalu dikembalikan, sehingga data akhir sama dengan awal.");
  const cur = await rec("Keadaan awal closure proyek A", "GET", `${D3}/api/v1/projects/${A}/closure`, { token: "token-contoh-pm", show: false });
  const item0 = cur.json?.checklist?.find((i) => i.itemCode === "FD-01");
  if (cur.status !== 200 || !item0 || cur.json.status === "closed") {
    note(`Closure tidak dapat diubah (HTTP ${cur.status}, status ${cur.json?.status}). Kasus ini menjadi pengujian penolakan: ${cur.json?.status === "closed" ? "closure sudah closed" : "closure belum ada"}.`);
    setScenario("INT-04", { status: "Belum diuji", reason: `closure ${cur.json?.status ?? "tidak ada"}` });
  } else {
    const a1 = await rec("Ubah FD-01 ke nilai sebaliknya", "PATCH", `${D3}/api/v1/projects/${A}/closure/checklist/FD-01`, { token: "token-contoh-pm", body: { done: !item0.done, evidenceNote: "Uji integrasi minggu 10" }, requestId: "REQ-W10-INT04-a" });
    const a2 = await rec("Kembalikan FD-01 ke nilai awal", "PATCH", `${D3}/api/v1/projects/${A}/closure/checklist/FD-01`, { token: "token-contoh-pm", body: { done: item0.done, evidenceNote: "Uji integrasi minggu 10: dikembalikan" }, requestId: "REQ-W10-INT04-b" });
    const aud = await rec("Jejak audit proyek A (dua perubahan terakhir)", "GET", `${D3}/api/v1/projects/${A}/audit-events?order=desc&limit=2`, { token: "token-contoh-pm" });
    const ids = (aud.json?.items ?? []).map((e) => e.requestId);
    const okW = a1.status === 200 && a2.status === 200 && ids.includes("REQ-W10-INT04-a") && ids.includes("REQ-W10-INT04-b");
    note(`Hasil INT-04: **${okW ? "Lulus" : "Gagal"}** (ubah ${a1.status}, kembalikan ${a2.status}); requestId pada audit: ${ids.join(", ")}; aktor audit: ${aud.json?.items?.[0]?.actorId}.`);
    setScenario("INT-04", { status: okW ? "Lulus" : "Gagal", http: { ubah: a1.status, kembali: a2.status, audit: aud.status }, requestIds: ids, actorId: aud.json?.items?.[0]?.actorId ?? null });
  }
  save("W10-B05-INT04-ubah-dan-audit.md", "INT-04: perubahan lewat D-3 sampai jejak audit");
}

writeFileSync(sumFile, JSON.stringify(summary, null, 2));
console.log(`Bukti ditulis ke ${OUT}/ (mode: F-1 ${modeLabel("F-1")}, D-1 ${modeLabel("D-1")}, E-5 ${modeLabel("E-5")})`);
