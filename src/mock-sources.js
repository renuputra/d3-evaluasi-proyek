import express from "express";
import { loadFixture } from "./fixtures.js";
import { accounts, TOKENS } from "./demo-tokens.js";

// MOCK untuk F-1, D-1, dan E-5. Bukan layanan nyata: data dibaca dari folder fixtures/.
// Bentuk respons mengikuti dokumen kelompok masing-masing; bagian yang belum terbit ditandai ASUMSI.
export function createMockSources({ employeeMap = {} } = {}) {
  const app = express();
  const projects = loadFixture("projects.json");
  const control = loadFixture("e5-control-data.json");

  // F-1: API-F1-01 GET /identity/accounts/{accountId} (OpenAPI F-1 v0.4.0, 28 Okt 2026).
  // Token harus yang diterbitkan login F-1 (di mock: token contoh). Pengguna biasa hanya boleh membaca akunnya sendiri.
  // Kode 400 dan 403 adalah ASUMSI: OpenAPI F-1 belum memberi contoh untuk keduanya.
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  app.get("/api/v1/identity/accounts/:accountId", (req, res) => {
    const m = (req.get("Authorization") || "").match(/^Bearer\s+(\S+)$/);
    const caller = m && accounts.find((a) => TOKENS[a.alias] === m[1]);
    if (!caller) return res.status(401).json({ code: "UNAUTHORIZED", message: "Token tidak ada, tidak valid, atau sudah kedaluwarsa." });
    const id = req.params.accountId;
    if (!UUID_RE.test(id)) return res.status(400).json({ code: "INVALID_ACCOUNT_ID", message: "Format accountId salah." });
    if (id !== caller.accountId) return res.status(403).json({ code: "FORBIDDEN", message: "Token hanya boleh membaca identitas akun miliknya sendiri." });
    const { accountId, name, roleCode, position, status } = caller;
    // employeeMap (MOCK_F1_EMPLOYEE_MAP): menyamakan employeeId akun mock dengan pmEmployeeId di D-1 nyata.
    const employeeId = employeeMap[accountId] ?? caller.employeeId;
    res.json({ accountId, employeeId, name, roleCode, position, status });
  });

  // D-1: API-K01-07 (OpenAPI D-1 v0.1, 13 Okt 2026). Butuh Bearer token; projectId harus UUID;
  // hanya proyek berstatus REGISTERED yang dibalas 200. Bentuk 404 mengikuti D-1: details berupa objek.
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  app.get("/api/v1/projects/:projectId", (req, res) => {
    if (!/^Bearer\s+\S+$/.test(req.get("Authorization") || "")) {
      return res.status(401).json({ code: "UNAUTHORIZED", message: "Token autentikasi tidak ditemukan atau telah kedaluwarsa" });
    }
    const id = req.params.projectId;
    if (!UUID.test(id)) return res.status(400).json({ code: "INVALID_PROJECT_ID_FORMAT", message: "Parameter projectId harus berformat UUID v7 valid" });
    const p = projects.find((x) => x.projectId === id && x.status === "REGISTERED");
    if (!p) return res.status(404).json({ code: "PROJECT_NOT_FOUND", message: `Data proyek dengan ID ${id} tidak ditemukan di sistem intake`, details: { requestedProjectId: id } });
    res.json(p);
  });

  // E-5: API-K05-09, data mentah risiko, isu, dan change log per periode.
  app.get("/api/v1/projects/:projectId/control-data", (req, res) => {
    if (!/^Bearer\s+\S+$/.test(req.get("Authorization") || "")) {
      return res.status(401).json({ code: "UNAUTHORIZED", message: "Token tidak ada atau tidak sah" });
    }
    const { periodStart, periodEnd } = req.query;
    const isDate = (v) => /^\d{4}-\d{2}-\d{2}$/.test(v ?? "");
    if (!isDate(periodStart) || !isDate(periodEnd) || periodEnd < periodStart) {
      return res.status(400).json({ code: "INVALID_PERIOD", message: "periodStart dan periodEnd harus YYYY-MM-DD dan periodEnd tidak boleh sebelum periodStart" });
    }
    if (!projects.some((x) => x.projectId === req.params.projectId)) {
      return res.status(404).json({ code: "PROJECT_NOT_FOUND", message: "Proyek tidak ditemukan" });
    }
    res.json({
      projectId: req.params.projectId,
      periodStart,
      periodEnd,
      generatedAt: "2026-10-21T04:00:00Z",
      riskIssues: control.riskIssues,
      changeLog: control.changeLog,
    });
  });

  return app;
}
