import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { loadFixture } from "./fixtures.js";

// Penyimpanan SQLite (satu file, tanpa server database). Antarmukanya sama dengan createStore() di store.js.
// Saat file belum berisi data, tabel diisi dari fixtures/ (seed). Setelah itu data tetap ada walau server dimatikan.
// Mengembalikan keadaan awal: npm run db:reset (menghapus file), lalu jalankan server lagi.
const SCHEMA = `
CREATE TABLE IF NOT EXISTS closures (
  project_id        TEXT PRIMARY KEY,
  closure_id        TEXT NOT NULL UNIQUE,
  status            TEXT CHECK (status IN ('ready_to_close','approved','handed_over','closed')),
  contract_end_date TEXT NOT NULL,
  uat_status        TEXT NOT NULL DEFAULT 'not_submitted' CHECK (uat_status IN ('not_submitted','approved','revision')),
  handover_date     TEXT,
  closed_at         TEXT,
  lessons_learned   TEXT,
  last_change       TEXT,
  updated_at        TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS checklist_items (
  project_id TEXT NOT NULL REFERENCES closures(project_id),
  item_code  TEXT NOT NULL,
  position   INTEGER NOT NULL,
  category   TEXT NOT NULL,
  label      TEXT NOT NULL,
  done       INTEGER NOT NULL DEFAULT 0,
  done_at    TEXT,
  PRIMARY KEY (project_id, item_code)
);
CREATE TABLE IF NOT EXISTS monthly_reports (
  report_id    TEXT PRIMARY KEY,
  project_id   TEXT NOT NULL,
  period       TEXT NOT NULL,
  period_start TEXT NOT NULL,
  period_end   TEXT NOT NULL,
  status       TEXT NOT NULL,
  achievements TEXT NOT NULL,
  next_plan    TEXT,
  approved_at  TEXT,
  approved_by  TEXT,
  UNIQUE (project_id, period)
);
-- Jejak audit: hanya ditambah. Pembaruan dan penghapusan ditolak oleh trigger di bawah.
CREATE TABLE IF NOT EXISTS audit_events (
  sequence        INTEGER PRIMARY KEY AUTOINCREMENT,
  event_id        TEXT NOT NULL UNIQUE,
  occurred_at     TEXT NOT NULL,
  actor_id        TEXT NOT NULL,
  actor_role      TEXT NOT NULL,
  action          TEXT NOT NULL,
  entity_type     TEXT NOT NULL,
  entity_id       TEXT NOT NULL,
  project_id      TEXT NOT NULL,
  before_json     TEXT,
  after_json      TEXT,
  outcome         TEXT NOT NULL,
  reason          TEXT,
  request_id      TEXT NOT NULL,
  service         TEXT NOT NULL,
  service_version TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_audit_project ON audit_events (project_id, sequence);
CREATE TRIGGER IF NOT EXISTS audit_events_no_update BEFORE UPDATE ON audit_events
BEGIN SELECT RAISE(ABORT, 'audit_events bersifat append-only: UPDATE ditolak'); END;
CREATE TRIGGER IF NOT EXISTS audit_events_no_delete BEFORE DELETE ON audit_events
BEGIN SELECT RAISE(ABORT, 'audit_events bersifat append-only: DELETE ditolak'); END;`;

// hooks.beforeAuditWrite: dipakai uji untuk mensimulasikan kegagalan penulisan audit (transaksi dibatalkan).
export function createSqliteStore(file, { hooks = {} } = {}) {
  if (file !== ":memory:") mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON");
  db.exec(SCHEMA);
  const template = loadFixture("checklist-template.json");

  const tx = (fn) => {
    db.exec("BEGIN");
    try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; }
  };
  const insertClosure = db.prepare(`INSERT INTO closures (project_id, closure_id, status, contract_end_date, uat_status, handover_date, closed_at, lessons_learned, last_change, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insertItem = db.prepare(`INSERT INTO checklist_items (project_id, item_code, position, category, label, done, done_at) VALUES (?, ?, ?, ?, ?, ?, ?)`);

  // Seed sekali: hanya bila tabel masih kosong.
  if (db.prepare("SELECT COUNT(*) AS n FROM closures").get().n === 0) {
    tx(() => {
      for (const c of loadFixture("closures.json")) {
        insertClosure.run(c.projectId, c.closureId, null, c.contractEndDate, "not_submitted", null, null, null, null, "2026-10-20T09:00:00+07:00");
        c.checklist.forEach((i, n) => insertItem.run(c.projectId, i.itemCode, n, i.category, i.label, i.done ? 1 : 0, null));
      }
    });
  }
  if (db.prepare("SELECT COUNT(*) AS n FROM monthly_reports").get().n === 0) {
    tx(() => {
      for (const r of loadFixture("reports.json")) {
        db.prepare(`INSERT INTO monthly_reports VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
          .run(r.reportId, r.projectId, r.period, r.periodStart, r.periodEnd, r.status, JSON.stringify(r.achievements ?? []), r.nextPlan ?? null, r.approvedAt ?? null, r.approvedBy ?? null);
      }
    });
  }

  const toClosure = (row) => row && {
    closureId: row.closure_id,
    projectId: row.project_id,
    status: row.status,
    contractEndDate: row.contract_end_date,
    checklist: db.prepare("SELECT item_code, category, label, done, done_at FROM checklist_items WHERE project_id = ? ORDER BY position").all(row.project_id)
      .map((i) => ({ itemCode: i.item_code, category: i.category, label: i.label, done: i.done === 1, doneAt: i.done_at })),
    uatStatus: row.uat_status,
    handoverDate: row.handover_date,
    closedAt: row.closed_at,
    lessonsLearned: row.lessons_learned,
    lastChange: row.last_change ? JSON.parse(row.last_change) : null,
    updatedAt: row.updated_at,
  };

  const insertAudit = (e) => {
    hooks.beforeAuditWrite?.(e);
    db.prepare(`INSERT INTO audit_events (event_id, occurred_at, actor_id, actor_role, action, entity_type, entity_id, project_id, before_json, after_json, outcome, reason, request_id, service, service_version)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(e.eventId, e.occurredAt, e.actorId, e.actorRole, e.action, e.entityType, e.entityId, e.projectId,
        e.before ? JSON.stringify(e.before) : null, e.after ? JSON.stringify(e.after) : null, e.outcome, e.reason, e.requestId, e.service, e.serviceVersion);
  };
  const writeClosure = (c) => {
    db.prepare(`UPDATE closures SET status = ?, uat_status = ?, handover_date = ?, closed_at = ?, lessons_learned = ?, last_change = ?, updated_at = ? WHERE project_id = ?`)
      .run(c.status, c.uatStatus, c.handoverDate, c.closedAt, c.lessonsLearned, c.lastChange ? JSON.stringify(c.lastChange) : null, c.updatedAt, c.projectId);
    const upd = db.prepare("UPDATE checklist_items SET done = ?, done_at = ? WHERE project_id = ? AND item_code = ?");
    for (const i of c.checklist) upd.run(i.done ? 1 : 0, i.doneAt, c.projectId, i.itemCode);
  };
  const toAudit = (r) => ({
    eventId: r.event_id, sequence: r.sequence, occurredAt: r.occurred_at, actorId: r.actor_id, actorRole: r.actor_role,
    action: r.action, entityType: r.entity_type, entityId: r.entity_id, projectId: r.project_id,
    before: r.before_json ? JSON.parse(r.before_json) : null, after: r.after_json ? JSON.parse(r.after_json) : null,
    outcome: r.outcome, reason: r.reason, requestId: r.request_id, service: r.service, serviceVersion: r.service_version,
  });

  return {
    getClosure: (projectId) => toClosure(db.prepare("SELECT * FROM closures WHERE project_id = ?").get(projectId)) ?? null,
    createClosure(projectId, contractEndDate, now, makeAudit) {
      return tx(() => {
        const n = db.prepare("SELECT COUNT(*) AS n FROM closures").get().n;
        const closureId = `CLS-2026-${String(n + 1).padStart(4, "0")}`;
        insertClosure.run(projectId, closureId, null, contractEndDate, "not_submitted", null, null, null, null, now);
        template.forEach((i, k) => insertItem.run(projectId, i.itemCode, k, i.category, i.label, 0, null));
        const created = this.getClosure(projectId);
        insertAudit(makeAudit(created));
        return created;
      });
    },
    // Menyimpan perubahan satu closure, checklist-nya, dan catatan auditnya dalam SATU transaksi:
    // bila penulisan audit gagal, perubahan bisnis ikut dibatalkan (rollback).
    commit(c, audit) {
      tx(() => { writeClosure(c); insertAudit(audit); });
    },
    listAudit(projectId, { action, limit = 50, order = "asc" } = {}) {
      const where = action ? "project_id = ? AND action = ?" : "project_id = ?";
      const args = action ? [projectId, action] : [projectId];
      const total = db.prepare(`SELECT COUNT(*) AS n FROM audit_events WHERE ${where}`).get(...args).n;
      const rows = db.prepare(`SELECT * FROM audit_events WHERE ${where} ORDER BY sequence ${order === "desc" ? "DESC" : "ASC"} LIMIT ?`).all(...args, limit);
      return { total, items: rows.map(toAudit) };
    },
    getReport(projectId, period) {
      const r = db.prepare("SELECT * FROM monthly_reports WHERE project_id = ? AND period = ?").get(projectId, period);
      return r ? {
        reportId: r.report_id, projectId: r.project_id, period: r.period, periodStart: r.period_start, periodEnd: r.period_end,
        status: r.status, achievements: JSON.parse(r.achievements), nextPlan: r.next_plan, approvedAt: r.approved_at, approvedBy: r.approved_by,
      } : null;
    },
    close: () => db.close(),
  };
}
