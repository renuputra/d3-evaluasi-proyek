import { loadFixture } from "./fixtures.js";
import { addDays } from "./clock.js";

// Penyimpanan di memori (bawaan, dipakai tes dan demo). Menjalankan ulang server mengembalikan data awal (seed) yang sama.
// Penyimpanan tahan restart: src/sqlite-store.js (npm run start:db).
// hooks.beforeAuditWrite: dipakai uji untuk mensimulasikan kegagalan penulisan audit.
export function createStore({ hooks = {} } = {}) {
  const closures = new Map();
  const audits = [];
  for (const c of loadFixture("closures.json")) {
    closures.set(c.projectId, {
      closureId: c.closureId,
      projectId: c.projectId,
      status: null,
      contractEndDate: c.contractEndDate, // sumber nyata: D-2 (belum tersedia), sementara dari seed
      checklist: c.checklist.map((i) => ({ ...i, doneAt: null })),
      uatStatus: "not_submitted",
      handoverDate: null,
      closedAt: null,
      lessonsLearned: null,
      lastChange: null,
      updatedAt: "2026-10-20T09:00:00+07:00",
    });
  }
  const reports = loadFixture("reports.json");
  const template = loadFixture("checklist-template.json"); // daftar item awal (sementara; final menunggu SOP-09 dan WI-07/WI-08)

  // Menerapkan perubahan data dan menulis audit sebagai satu kesatuan: bila salah satu gagal, keduanya dibatalkan.
  function commitAtomic(applyChange, audit) {
    const snapshot = new Map(closures);
    const auditCount = audits.length;
    try {
      applyChange();
      hooks.beforeAuditWrite?.(audit);
      audits.push({ ...structuredClone(audit), sequence: auditCount + 1 });
    } catch (e) {
      closures.clear();
      for (const [k, v] of snapshot) closures.set(k, v);
      audits.length = auditCount;
      throw e;
    }
  }

  return {
    // Salinan, bukan objek asli: perubahan baru berlaku setelah commit() berhasil (data + audit sekaligus).
    getClosure: (projectId) => (closures.has(projectId) ? structuredClone(closures.get(projectId)) : null),
    createClosure(projectId, contractEndDate, now, makeAudit) {
      const closureId = `CLS-2026-${String(closures.size + 1).padStart(4, "0")}`;
      const c = {
        closureId, projectId, status: null, contractEndDate,
        checklist: template.map((i) => ({ ...i, done: false, doneAt: null })),
        uatStatus: "not_submitted", handoverDate: null, closedAt: null, lessonsLearned: null, lastChange: null, updatedAt: now,
      };
      commitAtomic(() => closures.set(projectId, c), makeAudit(structuredClone(c)));
      return structuredClone(c);
    },
    // Menyimpan perubahan closure dan catatan auditnya bersama-sama; bila salah satu gagal, keduanya dibatalkan.
    commit(c, audit) {
      commitAtomic(() => closures.set(c.projectId, structuredClone(c)), audit);
    },
    listAudit: (projectId, { action, limit = 50, order = "asc" } = {}) => {
      const all = audits.filter((e) => e.projectId === projectId && (!action || e.action === action));
      const sorted = order === "desc" ? [...all].reverse() : all;
      return { total: all.length, items: structuredClone(sorted.slice(0, limit)) };
    },
    getReport: (projectId, period) => reports.find((r) => r.projectId === projectId && r.period === period) ?? null,
  };
}

export function checklistProgress(closure) {
  const total = closure.checklist.length;
  const done = closure.checklist.filter((i) => i.done).length;
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export const checklistTargetDate = (closure) => addDays(closure.contractEndDate, -7); // H-7 (mitra Q-04)
