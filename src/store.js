import { loadFixture } from "./fixtures.js";
import { addDays } from "./clock.js";

// Penyimpanan di memori (bawaan, dipakai tes dan demo). Menjalankan ulang server mengembalikan data awal (seed) yang sama.
// Penyimpanan tahan restart: src/sqlite-store.js (npm run start:db).
export function createStore() {
  const closures = new Map();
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

  return {
    getClosure: (projectId) => closures.get(projectId) ?? null,
    createClosure(projectId, contractEndDate, now) {
      const closureId = `CLS-2026-${String(closures.size + 1).padStart(4, "0")}`;
      const c = {
        closureId, projectId, status: null, contractEndDate,
        checklist: template.map((i) => ({ ...i, done: false, doneAt: null })),
        uatStatus: "not_submitted", handoverDate: null, closedAt: null, lessonsLearned: null, lastChange: null, updatedAt: now,
      };
      closures.set(projectId, c);
      return c;
    },
    save() {}, // memori: objek yang diubah sudah menjadi data tersimpan
    getReport: (projectId, period) => reports.find((r) => r.projectId === projectId && r.period === period) ?? null,
  };
}

export function checklistProgress(closure) {
  const total = closure.checklist.length;
  const done = closure.checklist.filter((i) => i.done).length;
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

export const checklistTargetDate = (closure) => addDays(closure.contractEndDate, -7); // H-7 (mitra Q-04)
