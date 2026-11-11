import { ApiError } from "./errors.js";

// Klien untuk layanan kelompok lain. Alamatnya diatur lewat F1_BASE_URL, D1_BASE_URL, E5_BASE_URL.
// Saat layanan tidak dapat dihubungi, D-3 membalas 503 DEPENDENCY_UNAVAILABLE (gaya E-3).
// E5_PROJECT_MAP: pemetaan sementara projectId D-3/D-1 (UUID) ke projectId milik E-5 (mis. PRJ-2026-014).
// Format: "uuid-1=PRJ-2026-014,uuid-2=PRJ-2026-015". Dibutuhkan selama format projectId antar kelompok belum disepakati.
export function parseProjectMap(text = "") {
  return Object.fromEntries(
    text.split(",").map((s) => s.trim().split("=").map((x) => x.trim())).filter(([a, b]) => a && b),
  );
}

// Bentuk item risiko/isu dari E-5 (OpenAPI E-5 v0.3.0) diubah ke bentuk laporan D-3: { id, type, title, level, status }.
// impactLevel pada E-5 boleh null.
const toRiskItem = ({ riskIssueId, type, title, impactLevel, status }) => ({
  id: riskIssueId, type, title, level: impactLevel ?? null, status,
});

export function createSources({ f1BaseUrl, d1BaseUrl, e5BaseUrl, e5Token, e5ProjectMap = {}, d1ProjectMap = {}, timeoutMs = 2000 }) {
  async function get(service, url, headers = {}) {
    try {
      return await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
    } catch {
      throw new ApiError(503, "DEPENDENCY_UNAVAILABLE", `Layanan ${service} tidak dapat dihubungi; coba lagi nanti`);
    }
  }
  const unavailable = (service) =>
    new ApiError(503, "DEPENDENCY_UNAVAILABLE", `Layanan ${service} membalas dengan kesalahan; coba lagi nanti`);

  return {
    f1: {
      // F-1 tidak punya endpoint "validasi token". D-3 membaca accountId dari klaim JWT (tanpa memverifikasi tanda tangan),
      // lalu memanggil API-F1-01 dengan token yang sama; F-1 yang menolak token palsu atau kedaluwarsa.
      // Mengembalikan { accountId, employeeId, name, roleCode, position, status }, atau null bila token tidak sah.
      async validate(authorization) {
        const token = authorization.replace(/^Bearer\s+/, "");
        let accountId;
        try {
          accountId = JSON.parse(Buffer.from(token.split(".")[1] ?? "", "base64url").toString("utf8")).accountId;
        } catch {
          return null; // bukan JWT
        }
        if (typeof accountId !== "string") return null;
        const r = await get("F-1", `${f1BaseUrl}/api/v1/identity/accounts/${encodeURIComponent(accountId)}`, { Authorization: authorization });
        if (r.status === 200) return r.json();
        if ([400, 401, 403, 404].includes(r.status)) return null; // token tidak sah atau klaim tidak cocok dengan akun
        throw unavailable("F-1");
      },
    },
    d1: {
      // Mengikuti API-K01-07 (OpenAPI D-1 v0.1): butuh Bearer token. D-3 memakai projectId, canonicalCode, projectName, pmEmployeeId.
      async getProject(projectId, authorization) {
        // d1ProjectMap (D1_PROJECT_MAP): ID proyek di D-3 -> ID proyek di D-1 nyata. Kosong = ID dipakai apa adanya.
        const d1Id = d1ProjectMap[projectId] ?? projectId;
        const r = await get("D-1", `${d1BaseUrl}/api/v1/projects/${encodeURIComponent(d1Id)}`, { Authorization: authorization });
        if (r.status === 200) return r.json();
        if (r.status === 404 || r.status === 400) return null; // proyek tidak dikenal D-1 atau ID tidak berformat benar
        if (r.status === 401) throw new ApiError(401, "UNAUTHORIZED", "Token tidak ada atau tidak sah");
        throw unavailable("D-1");
      },
    },
    e5: {
      // Mengikuti API-K05-09 (OpenAPI E-5 v0.3.0). Dua penyesuaian sementara (lihat README, bagian E-5 nyata):
      // projectId dipetakan lewat E5_PROJECT_MAP, dan bila E5_TOKEN diisi, token itu dipakai menggantikan token pengguna
      // karena E-5 belum menerima JWT F-1.
      async getControlData(projectId, periodStart, periodEnd, authorization) {
        const e5ProjectId = e5ProjectMap[projectId] ?? projectId;
        const q = new URLSearchParams({ periodStart, periodEnd });
        const r = await get("E-5", `${e5BaseUrl}/api/v1/projects/${encodeURIComponent(e5ProjectId)}/control-data?${q}`, {
          Authorization: e5Token ? `Bearer ${e5Token}` : authorization,
        });
        if (r.status !== 200) {
          const sebab = r.status >= 500
            ? `membalas dengan kesalahan (HTTP ${r.status}); coba lagi nanti`
            : `menolak permintaan (HTTP ${r.status}); periksa pemetaan projectId dan token layanan E-5`;
          throw new ApiError(503, "DEPENDENCY_UNAVAILABLE", `Layanan E-5 ${sebab}`);
        }
        const body = await r.json();
        return { riskIssues: (body.riskIssues ?? []).map(toRiskItem), changeLog: body.changeLog ?? [] };
      },
    },
  };
}
