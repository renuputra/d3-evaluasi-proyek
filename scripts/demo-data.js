// Bukti pertemuan 5: operasi buat, lihat, ubah, lihat ulang pada satu objek (closure proyek C),
// dua aturan validasi (VAL-01, VAL-02), dan pemeriksaan endpoint D-1 (mock).
// Jalankan setelah `npm start` (data awal harus segar):  npm run demo:data
// Hasil: demo-output/hasil-operasi-data.md dan .json. Nomor bukti (B-01, E-01, ...) dirujuk di laporan.
import { mkdirSync, writeFileSync } from "node:fs";
import { tokenOf } from "../src/demo-tokens.js";

const BASE = process.env.BASE_URL ?? "http://localhost:3003/api/v1";
const D1 = process.env.D1_BASE_URL ?? "http://localhost:4010/api/v1";
const C = "01924b1e-7f32-7a81-9b12-45e8a1234569"; // proyek C: REGISTERED di D-1, belum punya closure
const UNKNOWN = "01924b1e-7f32-7a81-9b12-45e8a9999999";
const PM = tokenOf("token-contoh-pm");

const calls = [];
async function call(base, method, path, { token, body } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && { "Content-Type": "application/json" }) },
    body: body && JSON.stringify(body),
  });
  const json = await res.json().catch(() => null);
  calls.push({ request: `${method} ${base}${path}`, token: token ? "(token contoh)" : null, body: body ?? null, status: res.status, response: json });
  return { status: res.status, json };
}
const d3 = (m, p, o = {}) => call(BASE, m, p, { token: PM, ...o });

const rows = [];
function step(id, aksi, harapan, ok, terlihat) {
  rows.push({ id, aksi, harapan, terlihat, lulus: ok });
  console.log(`[${ok ? "LULUS" : "GAGAL"}] ${id}. ${aksi}\n        -> ${terlihat}`);
}

try {
  const pre = await d3("GET", `/projects/${C}/closure`);
  if (pre.status !== 404 || pre.json?.code !== "CLOSURE_NOT_FOUND") {
    console.error("Data sudah berubah dari seed (demo ini pernah dijalankan). Hentikan server lalu jalankan `npm start` lagi.");
    process.exit(2);
  }

  // VAL-02 ditolak (dijalankan sebelum closure dibuat agar terlihat tidak ada data tersimpan)
  let r = await d3("POST", `/projects/${C}/closure`, { body: { contractEndDate: "2026-10-01" } });
  step("B-08", "PM membuat closure proyek C dengan contractEndDate 2026-10-01 (sebelum startDate proyek 2026-10-25)",
    "400 VALIDATION_ERROR pada contractEndDate", r.status === 400 && r.json.code === "VALIDATION_ERROR",
    `HTTP ${r.status}; code=${r.json?.code}; detail="${r.json?.details?.[0]?.field}: ${r.json?.details?.[0]?.reason}"`);
  r = await d3("GET", `/projects/${C}/closure`);
  step("B-09", "Setelah penolakan, PM membaca closure proyek C", "404 CLOSURE_NOT_FOUND (tidak ada data tersimpan)",
    r.status === 404 && r.json.code === "CLOSURE_NOT_FOUND", `HTTP ${r.status}; code=${r.json?.code}`);

  // Buat, lihat, ubah, lihat ulang
  r = await d3("POST", `/projects/${C}/closure`, { body: { contractEndDate: "2027-06-30" } });
  const id = r.json?.closureId;
  step("B-01", "PM membuat closure proyek C (POST .../closure, contractEndDate 2027-06-30)",
    "201; closureId terbentuk; status null; checklist 5 item; progress 0; checklistTargetDate 2027-06-23 (H-7)",
    r.status === 201 && id && r.json.status === null && r.json.checklist.length === 5 && r.json.checklistTargetDate === "2027-06-23",
    `HTTP ${r.status}; closureId=${id}; status=${r.json?.status}; item=${r.json?.checklist?.length}; progress=${r.json?.checklistProgress}; target=${r.json?.checklistTargetDate}`);
  r = await d3("GET", `/projects/${C}/closure`);
  step("B-02", "PM membuka closure proyek C (GET .../closure)", `200; closureId ${id}; data sama dengan hasil pembuatan`,
    r.status === 200 && r.json.closureId === id && r.json.checklistProgress === 0,
    `HTTP ${r.status}; closureId=${r.json?.closureId}; progress=${r.json?.checklistProgress}`);
  r = await d3("PATCH", `/projects/${C}/closure/checklist/FD-01`, { body: { done: true } });
  step("B-03", "PM mencentang item FD-01 (PATCH .../checklist/FD-01, done=true)", "200; done true; checklistProgress 20",
    r.status === 200 && r.json.done === true && r.json.checklistProgress === 20,
    `HTTP ${r.status}; itemCode=${r.json?.itemCode}; done=${r.json?.done}; progress=${r.json?.checklistProgress}`);
  r = await d3("GET", `/projects/${C}/closure`);
  const fd = r.json?.checklist?.find((i) => i.itemCode === "FD-01");
  step("B-04", "PM membaca ulang closure proyek C (request baru)", `200; closureId tetap ${id}; FD-01 done; progress 20`,
    r.status === 200 && r.json.closureId === id && fd?.done === true && r.json.checklistProgress === 20,
    `HTTP ${r.status}; closureId=${r.json?.closureId}; FD-01.done=${fd?.done}; progress=${r.json?.checklistProgress}`);

  // VAL-01 ditolak, lalu data tetap
  r = await d3("PATCH", `/projects/${C}/closure/status`, { body: { targetStatus: "ready_to_close" } });
  step("B-06", "PM meminta status ready_to_close saat baru FD-01 yang selesai", "409 CHECKLIST_INCOMPLETE",
    r.status === 409 && r.json.code === "CHECKLIST_INCOMPLETE",
    `HTTP ${r.status}; code=${r.json?.code}; detail="${r.json?.details?.[0]?.reason}"`);
  r = await d3("GET", `/projects/${C}/closure`);
  step("B-07", "Setelah penolakan, PM membaca closure proyek C", "status tetap null; progress tetap 20; FD-01 tetap done",
    r.json.status === null && r.json.checklistProgress === 20 && r.json.checklist.find((i) => i.itemCode === "FD-01").done === true,
    `status=${r.json?.status}; progress=${r.json?.checklistProgress}; FD-01.done=${r.json?.checklist?.find((i) => i.itemCode === "FD-01")?.done}`);

  // VAL-01 valid
  for (const code of ["DOC-01", "HND-01", "CLS-01"]) await d3("PATCH", `/projects/${C}/closure/checklist/${code}`, { body: { done: true } });
  await d3("PATCH", `/projects/${C}/closure/checklist/UAT-01`, { body: { done: true, uatResult: "approved" } });
  r = await d3("PATCH", `/projects/${C}/closure/status`, { body: { targetStatus: "ready_to_close" } });
  step("B-05", "Setelah semua item selesai dan UAT disetujui, PM meminta status ready_to_close", "200; previousStatus null; status ready_to_close",
    r.status === 200 && r.json.status === "ready_to_close" && r.json.previousStatus === null,
    `HTTP ${r.status}; previousStatus=${r.json?.previousStatus}; status=${r.json?.status}`);

  // Endpoint D-1 (mock), dipanggil langsung seperti konsumen
  r = await call(D1, "GET", `/projects/${C}`, { token: PM });
  step("E-01", "Memanggil D-1 (mock): GET /projects/{projectId} proyek C dengan token",
    "200; canonicalCode 202603; pmEmployeeId 01929b4a-5f10-7a22-9d44-3c8f1b2e7a90; status REGISTERED; sesuai skema ProjectCanonicalResponse D-1 v0.1",
    r.status === 200 && r.json.canonicalCode === "202603" && r.json.pmEmployeeId === "01929b4a-5f10-7a22-9d44-3c8f1b2e7a90" && r.json.status === "REGISTERED",
    `HTTP ${r.status}; canonicalCode=${r.json?.canonicalCode}; pmEmployeeId=${r.json?.pmEmployeeId}; status=${r.json?.status}; poReceived=${r.json?.poReceived}`);
  r = await call(D1, "GET", `/projects/${UNKNOWN}`, { token: PM });
  step("E-02", "Memanggil D-1 (mock) dengan projectId yang tidak dikenal", "404 PROJECT_NOT_FOUND; details.requestedProjectId terisi",
    r.status === 404 && r.json.code === "PROJECT_NOT_FOUND" && r.json.details?.requestedProjectId === UNKNOWN,
    `HTTP ${r.status}; code=${r.json?.code}; details.requestedProjectId=${r.json?.details?.requestedProjectId}`);
  r = await call(D1, "GET", `/projects/abc`, { token: PM });
  step("E-03", "Memanggil D-1 (mock) dengan projectId bukan UUID", "400 INVALID_PROJECT_ID_FORMAT",
    r.status === 400 && r.json.code === "INVALID_PROJECT_ID_FORMAT", `HTTP ${r.status}; code=${r.json?.code}`);
} catch (e) {
  console.error(`\nTidak dapat menjalankan demo: ${e.message}\nPastikan server sudah berjalan (npm start), BASE_URL (${BASE}) dan D1_BASE_URL (${D1}) benar.`);
  process.exit(2);
}

rows.sort((a, b) => a.id.localeCompare(b.id));
const lulus = rows.filter((x) => x.lulus).length;
const esc = (s) => String(s).replace(/\|/g, "\\|");
mkdirSync("demo-output", { recursive: true });
writeFileSync("demo-output/hasil-operasi-data.md",
  `# Bukti operasi data dan validasi D-3 (pertemuan 5)\n\nDijalankan: ${new Date().toISOString()}\nBase URL D-3: ${BASE}\nBase URL D-1 (mock): ${D1}\nNode.js: ${process.version}\nRingkasan: ${lulus} dari ${rows.length} langkah lulus\n\n| Bukti | Aksi dan masukan | Hasil yang diharapkan | Hasil yang terlihat | Lulus |\n|---|---|---|---|---|\n${rows.map((x) => `| ${x.id} | ${esc(x.aksi)} | ${esc(x.harapan)} | ${esc(x.terlihat)} | ${x.lulus ? "ya" : "TIDAK"} |`).join("\n")}\n`);
writeFileSync("demo-output/hasil-operasi-data.json", JSON.stringify({ baseUrl: BASE, d1BaseUrl: D1, langkah: rows, panggilan: calls }, null, 2) + "\n");
console.log(`\n${lulus} dari ${rows.length} langkah lulus. Bukti: demo-output/hasil-operasi-data.md dan .json`);
process.exit(lulus === rows.length ? 0 : 1);
