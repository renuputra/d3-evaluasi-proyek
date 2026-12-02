import express from "express";
import * as OpenApiValidator from "express-openapi-validator";
import { fileURLToPath } from "node:url";
import { ApiError } from "./errors.js";
import { createStore, checklistProgress, checklistTargetDate } from "./store.js";
import { addDays, nowWib } from "./clock.js";
import { accounts, TOKENS } from "./demo-tokens.js";
import { randomUUID } from "node:crypto";
import { buildAuditEvent, snapshotClosure, snapshotItem } from "./audit.js";

const SPEC = fileURLToPath(new URL("../openapi.yaml", import.meta.url));
const STATUS_ORDER = [null, "ready_to_close", "approved", "handed_over", "closed"];

// accessLog: fungsi yang menerima satu baris log (objek) per permintaan /api/v1; kosong = tidak mencatat.
export function createApp({ sources, store = createStore(), clock = nowWib, accessLog = null, sourceInfo = [{ name: "F-1", mode: "mock" }, { name: "D-1", mode: "mock" }, { name: "E-5", mode: "mock" }] }) {
  const app = express();

  // requestId: dipakai ulang dari header X-Request-Id bila wajar, kalau tidak dibuat baru. Dikembalikan di header respons,
  // dicatat pada log akses, dan disimpan pada setiap peristiwa audit sebagai korelasi.
  app.use((req, res, next) => {
    const given = req.get("X-Request-Id");
    req.id = given && /^[A-Za-z0-9._-]{1,64}$/.test(given) ? given : `req-${randomUUID().slice(0, 8)}`;
    res.set("X-Request-Id", req.id);
    if (accessLog && req.path.startsWith("/api/")) {
      res.on("finish", () => accessLog({
        time: clock(), requestId: req.id, method: req.method, path: req.originalUrl.split("?")[0],
        status: res.statusCode, actorId: req.identity?.accountId ?? null, errorCode: res.locals.errorCode ?? null,
      }));
    }
    next();
  });
  app.use(express.json());

  // Tampilan web (berkas statis di folder public/), dilayani sebelum validator kontrak karena bukan bagian dari API.
  // Daftar pengguna contoh untuk tampilan lokal (bukan bagian kontrak API). Dihapus saat F-1 nyata dipakai.
  app.get("/demo/users", (req, res) => res.json(accounts.map((a) => ({ label: a.label, name: a.name, roleCode: a.roleCode, position: a.position, token: TOKENS[a.alias] }))));
  // Mode sumber data (mock atau nyata) untuk panel di tampilan web.
  app.get("/demo/sources", (req, res) => res.json(sourceInfo));
  app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));

  // Request dan respons divalidasi terhadap openapi.yaml: bila tidak cocok kontrak, respons ditolak (500).
  app.use(OpenApiValidator.middleware({ apiSpec: SPEC, validateRequests: true, validateResponses: true, validateSecurity: false }));

  const router = express.Router();

  // Autentikasi dan otorisasi: token valid (F-1), proyek ada (D-1), pemanggil adalah PM proyek tersebut.
  async function guard(req, res, next) {
    try {
      const authorization = req.get("Authorization") || "";
      if (!/^Bearer\s+\S+$/.test(authorization)) throw new ApiError(401, "UNAUTHORIZED", "Token tidak ada atau tidak sah");
      const identity = await sources.f1.validate(authorization);
      if (!identity) throw new ApiError(401, "UNAUTHORIZED", "Token tidak ada atau tidak sah");
      const { projectId } = req.params;
      const project = await sources.d1.getProject(projectId, authorization);
      if (!project) throw new ApiError(404, "PROJECT_NOT_FOUND", `Proyek dengan projectId ${projectId} tidak ditemukan`);
      // employeeId dari F-1 (API-F1-01) dicocokkan dengan pmEmployeeId dari D-1. Keduanya dibandingkan sebagai teks biasa
      // karena format employeeId belum seragam antarkelompok (F-1: UUID v7; dokumen D-1 13 Okt: SDM-xxxx).
      if (identity.status !== "active") throw new ApiError(403, "FORBIDDEN", "Akun tidak aktif");
      if (identity.roleCode !== "PM" || identity.employeeId !== project.pmEmployeeId) {
        throw new ApiError(403, "FORBIDDEN", "Pengguna bukan PM proyek ini");
      }
      req.project = project;
      req.authorization = authorization;
      req.identity = identity;
      next();
    } catch (e) {
      next(e);
    }
  }
  const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

  const getClosureOr404 = (projectId) => {
    const closure = store.getClosure(projectId);
    if (!closure) throw new ApiError(404, "CLOSURE_NOT_FOUND", `Closure untuk proyek ${projectId} belum dibuat`);
    return closure;
  };
  const closureView = (c, includeChecklist) => ({
    closureId: c.closureId,
    projectId: c.projectId,
    status: c.status,
    contractEndDate: c.contractEndDate,
    checklistTargetDate: checklistTargetDate(c),
    checklist: includeChecklist ? c.checklist.map(({ itemCode, category, label, done, doneAt }) => ({ itemCode, category, label, done, doneAt })) : [],
    checklistProgress: checklistProgress(c),
    uatStatus: c.uatStatus,
    handoverDate: c.handoverDate,
    closedAt: c.closedAt,
    lessonsLearned: c.lessonsLearned,
    updatedAt: c.updatedAt,
  });

  // API-K03-01 getMonthlyReport
  router.get("/projects/:projectId/monthly-reports/:period", guard, handle(async (req, res) => {
    const { projectId, period } = req.params;
    const meta = store.getReport(projectId, period);
    if (!meta) throw new ApiError(404, "REPORT_NOT_FOUND", `Laporan periode ${period} untuk proyek ${projectId} tidak ditemukan`);
    const control = await sources.e5.getControlData(projectId, meta.periodStart, meta.periodEnd, req.authorization);
    const pick = (type) => control.riskIssues.filter((i) => i.type === type).map(({ id, title, level, status }) => ({ id, title, level, status }));
    res.json({
      reportId: meta.reportId,
      projectId,
      period,
      periodStart: meta.periodStart,
      periodEnd: meta.periodEnd,
      readyTarget: addDays(meta.periodEnd, -5), // H-5
      status: meta.status,
      // Belum terintegrasi: progres/tugas (E-4), milestone/resource (E-3). Dikembalikan null atau kosong.
      progressPercent: null,
      achievements: meta.achievements,
      tasksCompleted: [],
      tasksOngoing: [],
      milestones: [],
      risks: pick("RISK"),
      issues: pick("ISSUE"),
      resources: [],
      nextPlan: meta.nextPlan,
      supportingEvidence: [],
      approvedAt: meta.approvedAt,
      approvedBy: meta.approvedBy,
    });
  }));

  // API-K03-05 createClosure
  router.post("/projects/:projectId/closure", guard, handle(async (req, res) => {
    const { projectId } = req.params;
    const existing = store.getClosure(projectId);
    if (existing) throw new ApiError(409, "CLOSURE_ALREADY_EXISTS", `Closure untuk proyek ${projectId} sudah ada (${existing.closureId})`);
    // Tanggal kontrak selesai: dari request; bila kosong, targetEndDate D-1 (sementara, sumber nyata: D-2).
    const contractEndDate = req.body?.contractEndDate ?? req.project.targetEndDate;
    if (contractEndDate < req.project.startDate) {
      throw new ApiError(400, "VALIDATION_ERROR", "Isi request tidak valid", [
        { field: "contractEndDate", reason: `Tidak boleh sebelum startDate proyek (${req.project.startDate})` },
      ]);
    }
    const now = clock();
    const created = store.createClosure(projectId, contractEndDate, now, (c) => buildAuditEvent({
      now, req, action: "closure.created", entityType: "closure", entityId: c.closureId,
      before: null, after: { ...snapshotClosure(c), contractEndDate: c.contractEndDate },
    }));
    res.status(201).json(closureView(created, true));
  }));

  // API-K03-02 getClosure
  router.get("/projects/:projectId/closure", guard, handle(async (req, res) => {
    const closure = getClosureOr404(req.params.projectId);
    res.json(closureView(closure, req.query.includeChecklist !== false));
  }));

  // API-K03-03 updateChecklistItem
  router.patch("/projects/:projectId/closure/checklist/:itemCode", guard, handle(async (req, res) => {
    const closure = getClosureOr404(req.params.projectId);
    const item = closure.checklist.find((i) => i.itemCode === req.params.itemCode);
    if (!item) throw new ApiError(404, "CHECKLIST_ITEM_NOT_FOUND", `Item checklist ${req.params.itemCode} tidak dikenal`);
    if (closure.status === "closed") throw new ApiError(409, "CLOSURE_ALREADY_CLOSED", "Closure sudah berstatus closed; checklist tidak dapat diubah");
    const { done, uatResult } = req.body;
    if (item.category === "uat_approval" && !uatResult) {
      throw new ApiError(400, "VALIDATION_ERROR", "Isi request tidak valid", [{ field: "uatResult", reason: "Wajib diisi untuk item UAT" }]);
    }
    const progressBody = (u) => ({
      itemCode: item.itemCode,
      category: item.category,
      done: item.done,
      doneAt: item.doneAt,
      uatResult: item.category === "uat_approval" ? closure.uatStatus === "not_submitted" ? null : closure.uatStatus : null,
      checklistProgress: checklistProgress(closure),
      updatedBy: req.identity.accountId,
      updatedAt: u,
    });
    // Permintaan diulang dengan isi yang sama: tidak ada perubahan bisnis, jadi data, waktu selesai, dan audit tidak berubah.
    const unchanged = item.done === done && (item.category !== "uat_approval" || closure.uatStatus === uatResult);
    if (unchanged) return res.json(progressBody(closure.updatedAt));

    const now = clock();
    const before = snapshotItem(item, closure);
    item.done = done;
    item.doneAt = done ? now : null;
    if (item.category === "uat_approval") closure.uatStatus = uatResult; // UAT disetujui klien secara offline, dicatat manual oleh PM
    closure.updatedAt = now;
    store.commit(closure, buildAuditEvent({
      now, req, action: "checklist.updated", entityType: "checklist_item", entityId: `${closure.closureId}:${item.itemCode}`,
      before, after: snapshotItem(item, closure), reason: req.body.evidenceNote ?? null,
    }));
    res.json(progressBody(now));
  }));

  // API-K03-04 updateClosureStatus
  router.patch("/projects/:projectId/closure/status", guard, handle(async (req, res) => {
    const closure = getClosureOr404(req.params.projectId);
    const { targetStatus, handoverDate } = req.body;
    const view = (c) => ({
      closureId: c.closureId,
      projectId: c.projectId,
      previousStatus: c.lastChange?.previousStatus ?? null,
      status: c.status,
      changedBy: c.lastChange.changedBy,
      changedAt: c.lastChange.changedAt,
      closedAt: c.closedAt,
    });
    if (closure.status === targetStatus) return res.json(view(closure)); // diulang: idempoten, data tidak berubah

    if (STATUS_ORDER.indexOf(targetStatus) !== STATUS_ORDER.indexOf(closure.status) + 1) {
      throw new ApiError(409, "INVALID_STATUS_TRANSITION", `Status ${closure.status ?? "belum ada"} tidak dapat langsung menjadi ${targetStatus}`);
    }
    if (targetStatus === "ready_to_close") {
      const undone = closure.checklist.filter((i) => !i.done).map((i) => i.itemCode);
      if (undone.length > 0) {
        throw new ApiError(409, "CHECKLIST_INCOMPLETE", `Checklist closing belum lengkap: ${undone.length} item belum selesai`, [
          { field: "checklist", reason: `Item belum selesai: ${undone.join(", ")}` },
        ]);
      }
      if (closure.uatStatus !== "approved") throw new ApiError(409, "UAT_NOT_APPROVED", "UAT belum disetujui klien");
    }
    if (targetStatus === "handed_over" && !handoverDate) {
      throw new ApiError(400, "VALIDATION_ERROR", "Isi request tidak valid", [
        { field: "handoverDate", reason: "Wajib diisi bila targetStatus = handed_over" },
      ]);
    }

    const now = clock();
    const before = snapshotClosure(closure);
    closure.lastChange = { previousStatus: closure.status, changedBy: req.identity.accountId, changedAt: now };
    closure.status = targetStatus;
    if (targetStatus === "handed_over") closure.handoverDate = handoverDate;
    if (targetStatus === "closed") closure.closedAt = now;
    closure.updatedAt = now;
    store.commit(closure, buildAuditEvent({
      now, req, action: "closure.status_changed", entityType: "closure", entityId: closure.closureId,
      before, after: snapshotClosure(closure), reason: req.body.note ?? null,
    }));
    res.json(view(closure));
  }));

  // API-K03-06 listAuditEvents: PM proyek membaca jejak audit proyeknya. Tidak ada operasi ubah atau hapus.
  router.get("/projects/:projectId/audit-events", guard, handle(async (req, res) => {
    const { projectId } = req.params;
    const { action, limit, order } = req.query;
    const { total, items } = store.listAudit(projectId, { action, limit, order });
    res.json({ projectId, total, items });
  }));

  app.use("/api/v1", router);

  // Penanganan kesalahan: semua dibalas dalam bentuk { code, message, details? }.
  app.use((err, req, res, next) => {
    if (err instanceof ApiError) {
      res.locals.errorCode = err.code;
      return res.status(err.status).json({ code: err.code, message: err.message, ...(err.details && { details: err.details }) });
    }
    const status = err.status ?? 500;
    if (status === 400) {
      const details = (err.errors ?? []).map((e) => ({
        field: String(e.path ?? "").split("/").filter(Boolean).pop() ?? "request",
        reason: e.message ?? "tidak valid",
      }));
      const isPeriod = details.some((d) => d.field === "period");
      res.locals.errorCode = isPeriod ? "INVALID_PERIOD" : "VALIDATION_ERROR";
      return res.status(400).json({
        code: isPeriod ? "INVALID_PERIOD" : "VALIDATION_ERROR",
        message: isPeriod ? "Format period harus YYYY-MM" : "Isi request tidak valid",
        details,
      });
    }
    if (status === 404) { res.locals.errorCode = "NOT_FOUND"; return res.status(404).json({ code: "NOT_FOUND", message: "Endpoint tidak ditemukan" }); }
    if (status === 405) { res.locals.errorCode = "METHOD_NOT_ALLOWED"; return res.status(405).json({ code: "METHOD_NOT_ALLOWED", message: "Metode tidak diizinkan pada endpoint ini" }); }
    console.error(err);
    res.status(500).type("text/plain").send("Kesalahan server");
  });

  return app;
}
