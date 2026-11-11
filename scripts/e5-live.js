// Bukti integrasi nyata D-3 -> E-5 (API-K05-09). Jalankan setelah:
//   1) server E-5 aktif (php artisan serve), 2) D-3 aktif dengan .env berisi E5_BASE_URL, E5_TOKEN, E5_PROJECT_MAP
//   (npm run start:e5). Lalu: npm run demo:e5
// Hasil ditulis ke demo-output/bukti-e5-nyata.md (B-01 sampai B-04 pada laporan Pertemuan 6).
import { mkdirSync, writeFileSync } from "node:fs";
import { tokenOf } from "../src/demo-tokens.js";
import { parseProjectMap } from "../src/sources.js";

const D3 = process.env.D3_BASE_URL ?? "http://localhost:3003/api/v1";
const E5 = process.env.E5_BASE_URL;
const TOKEN = process.env.E5_TOKEN;
const MAP = parseProjectMap(process.env.E5_PROJECT_MAP);
const A = "01924b1e-7f32-7a81-9b12-45e8a1234567"; // proyek A pada seed D-3
const E5_ID = MAP[A];
if (!E5 || !TOKEN || !E5_ID || E5.includes(":4010")) {
  console.error("Isi .env dulu (lihat README, bagian 'Menyambung ke E-5 nyata'):\n  E5_BASE_URL=http://localhost:8000\n  E5_TOKEN=mock-acc-pm-0007\n  E5_PROJECT_MAP=" + A + "=PRJ-2026-014");
  process.exit(2);
}

const PERIOD = ["2026-10-01", "2026-10-31"];
const log = [];
let gagal = 0;
const out = (line) => { console.log(line); log.push(line); };
async function http(method, url, headers = {}) {
  const res = await fetch(url, { method, headers });
  return { status: res.status, json: await res.json().catch(() => null) };
}
function cek(nama, ok, ringkas) {
  if (!ok) gagal++;
  out(`[${ok ? "LULUS" : "GAGAL"}] ${nama}\n        -> ${ringkas}`);
}

out(`# Bukti integrasi nyata D-3 -> E-5 (${new Date().toISOString()})`);
out(`E-5: ${E5}; proyek E-5: ${E5_ID}; D-3: ${D3}; periode ${PERIOD.join(" s/d ")}\n`);

// B-02: panggilan langsung ke E-5 (pembanding)
const q = `periodStart=${PERIOD[0]}&periodEnd=${PERIOD[1]}`;
const e5Url = `${E5}/api/v1/projects/${E5_ID}/control-data?${q}`;
out(`Request E-5   : GET ${e5Url}  (Authorization: Bearer ${TOKEN})`);
const e5 = await http("GET", e5Url, { Authorization: `Bearer ${TOKEN}` });
const e5Items = e5.json?.riskIssues ?? [];
cek("B-02 E-5 membalas 200 dengan riskIssues", e5.status === 200 && Array.isArray(e5Items) && e5Items.length > 0,
  `HTTP ${e5.status}; riskIssues=${e5Items.length}; changeLog=${e5.json?.changeLog?.length}; ID: ${e5Items.map((i) => i.riskIssueId).join(", ")}`);

// B-01 dan B-03: laporan bulanan D-3 yang memanggil E-5
const d3Url = `${D3}/projects/${A}/monthly-reports/2026-10`;
out(`Request D-3   : GET ${d3Url}  (Authorization: Bearer <JWT PM contoh>)`);
const rep = await http("GET", d3Url, { Authorization: `Bearer ${tokenOf("token-contoh-pm")}` });
const dari = [...(rep.json?.risks ?? []), ...(rep.json?.issues ?? [])];
const idE5 = e5Items.map((i) => i.riskIssueId).sort();
const idD3 = dari.map((i) => i.id).sort();
cek("B-03 Laporan D-3 memuat risiko dan isu dari E-5 (ID sama)", rep.status === 200 && idE5.length > 0 && JSON.stringify(idE5) === JSON.stringify(idD3),
  `HTTP ${rep.status}; risks=${rep.json?.risks?.length}; issues=${rep.json?.issues?.length}; ID D-3: ${idD3.join(", ")}`);
const lv = dari.every((d) => { const s = e5Items.find((i) => i.riskIssueId === d.id); return s && (s.impactLevel ?? null) === d.level && s.status === d.status; });
cek("B-03 Level dan status sama dengan E-5 (impactLevel menjadi level)", lv, dari.map((d) => `${d.id.slice(0, 8)}: level=${d.level}, status=${d.status}`).join("; "));

// B-04: E-5 menolak token tidak sah (perilaku pada sisi produsen)
const bad = await http("GET", e5Url, { Authorization: "Bearer token-salah" });
cek("B-04 E-5 menolak token tidak sah", bad.status === 401, `HTTP ${bad.status}; code=${bad.json?.code}`);

mkdirSync("demo-output", { recursive: true });
writeFileSync("demo-output/bukti-e5-nyata.md", "```\n" + log.join("\n") + "\n```\n");
out(`\n${gagal === 0 ? "SEMUA LULUS" : gagal + " GAGAL"}. Hasil tersimpan di demo-output/bukti-e5-nyata.md`);
process.exit(gagal ? 1 : 0);
