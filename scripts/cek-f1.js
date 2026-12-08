// Cek apakah F-1 (nyata atau mock) bisa dihubungi dan membalas sesuai kontrak API-F1-01.
// Pakai: npm run cek:f1 -- <token>   (F1_BASE_URL dari .env; tanpa token memakai token demo PM)
import { TOKENS } from "../src/demo-tokens.js";
const base = process.env.F1_BASE_URL ?? `http://localhost:${process.env.MOCK_PORT ?? 4010}`;
const arg = process.argv[2];
const token = arg ?? TOKENS["token-contoh-pm"] ?? Object.values(TOKENS)[0];
console.log(`F-1: ${base}`);
if (!token) { console.log("Beri token akun fiktif sebagai argumen."); process.exit(1); }
try {
  const [, payload] = token.split(".");
  const accountId = JSON.parse(Buffer.from(payload, "base64url").toString()).accountId;
  const r = await fetch(`${base}/api/v1/identity/accounts/${encodeURIComponent(accountId)}`, { headers: { Authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(5000) });
  const body = await r.json().catch(() => null);
  console.log(`HTTP ${r.status}`, body ? JSON.stringify(body) : "(bukan JSON)");
  const ok = r.status === 200 && body?.employeeId && body?.roleCode;
  console.log(ok ? "OK: F-1 membalas employeeId dan roleCode." : "GAGAL: balasan tidak sesuai kontrak (butuh 200 dengan employeeId dan roleCode).");
  process.exit(ok ? 0 : 1);
} catch (e) { console.log("GAGAL: tidak dapat menghubungi F-1 -", e.message); process.exit(1); }
