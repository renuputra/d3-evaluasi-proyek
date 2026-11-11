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
);`;

export function createSqliteStore(file) {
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

  return {
    getClosure: (projectId) => toClosure(db.prepare("SELECT * FROM closures WHERE project_id = ?").get(projectId)) ?? null,
    createClosure(projectId, contractEndDate, now) {
      return tx(() => {
        const n = db.prepare("SELECT COUNT(*) AS n FROM closures").get().n;
        const closureId = `CLS-2026-${String(n + 1).padStart(4, "0")}`;
        insertClosure.run(projectId, closureId, null, contractEndDate, "not_submitted", null, null, null, null, now);
        template.forEach((i, k) => insertItem.run(projectId, i.itemCode, k, i.category, i.label, 0, null));
        return this.getClosure(projectId);
      });
    },
    // Menyimpan perubahan satu closure beserta checklist-nya dalam satu transaksi: gagal berarti tidak ada yang berubah.
    save(c) {
      tx(() => {
        db.prepare(`UPDATE closures SET status = ?, uat_status = ?, handover_date = ?, closed_at = ?, lessons_learned = ?, last_change = ?, updated_at = ? WHERE project_id = ?`)
          .run(c.status, c.uatStatus, c.handoverDate, c.closedAt, c.lessonsLearned, c.lastChange ? JSON.stringify(c.lastChange) : null, c.updatedAt, c.projectId);
        const upd = db.prepare("UPDATE checklist_items SET done = ?, done_at = ? WHERE project_id = ? AND item_code = ?");
        for (const i of c.checklist) upd.run(i.done ? 1 : 0, i.doneAt, c.projectId, i.itemCode);
      });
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
