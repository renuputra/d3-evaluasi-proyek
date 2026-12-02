import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createSqliteStore } from "../src/sqlite-store.js";
import { startAll, call, A, B, fakeAudit } from "../testlib/helpers.js";

const tmp = () => join(mkdtempSync(join(tmpdir(), "d3-db-")), "d3.sqlite");

test("SQLite: seed dimuat sekali dan alur penutupan tersimpan setelah server dan koneksi ditutup", async () => {
  const file = tmp();
  let store = createSqliteStore(file);
  let s = await startAll({ store });
  try {
    assert.equal((await call(s.base, "GET", `/projects/${A}/closure`)).json.checklistProgress, 0);
    for (const code of ["FD-01", "DOC-01", "HND-01", "CLS-01"]) {
      assert.equal((await call(s.base, "PATCH", `/projects/${A}/closure/checklist/${code}`, { body: { done: true } })).status, 200);
    }
    const uat = await call(s.base, "PATCH", `/projects/${A}/closure/checklist/UAT-01`, { body: { done: true, uatResult: "approved" } });
    assert.equal(uat.status, 200);
    assert.equal((await call(s.base, "PATCH", `/projects/${A}/closure/status`, { body: { targetStatus: "ready_to_close" } })).status, 200);
  } finally { s.close(); store.close(); }

  // "Server dimatikan lalu dijalankan lagi": koneksi baru ke berkas yang sama.
  store = createSqliteStore(file);
  s = await startAll({ store });
  try {
    const r = await call(s.base, "GET", `/projects/${A}/closure`);
    assert.equal(r.json.status, "ready_to_close");
    assert.equal(r.json.checklistProgress, 100);
    assert.equal(r.json.uatStatus, "approved");
    assert.equal(r.json.checklist.length, 5);
  } finally { s.close(); store.close(); rmSync(file, { force: true }); }
});

test("SQLite: penolakan 409 tidak mengubah data, juga setelah dibuka ulang", async () => {
  const file = tmp();
  let store = createSqliteStore(file);
  let s = await startAll({ store });
  try {
    const before = (await call(s.base, "GET", `/projects/${B}/closure`)).json;
    const bad = await call(s.base, "PATCH", `/projects/${B}/closure/status`, { body: { targetStatus: "ready_to_close" } });
    assert.equal(bad.status, 409);
    assert.equal(bad.json.code, "CHECKLIST_INCOMPLETE");
    assert.deepEqual((await call(s.base, "GET", `/projects/${B}/closure`)).json, before);
  } finally { s.close(); store.close(); }
  store = createSqliteStore(file);
  try {
    const c = store.getClosure(B);
    assert.equal(c.status, null);
    assert.equal(c.checklist.filter((i) => i.done).length, 3);
  } finally { store.close(); rmSync(file, { force: true }); }
});

test("SQLite: closure baru tersimpan, bernomor lanjutan, dan laporan bulanan terbaca dari database", () => {
  const file = tmp();
  let store = createSqliteStore(file);
  const C = "01924b1e-7f32-7a81-9b12-45e8a1234569";
  try {
    assert.equal(store.getClosure(C), null);
    const c = store.createClosure(C, "2027-01-31", "2026-11-11T10:00:00+07:00", (cl) => ({ ...fakeAudit, entityId: cl.closureId, projectId: C }));
    assert.equal(c.closureId, "CLS-2026-0003");
    assert.equal(c.checklist.length, 5);
    assert.equal(store.getReport(A, "2026-10").reportId, "RPT-2026-014-2026-10");
    assert.equal(store.getReport(A, "2099-01"), null);
  } finally { store.close(); }
  store = createSqliteStore(file);
  try {
    assert.equal(store.getClosure(C).contractEndDate, "2027-01-31");
    assert.equal(store.getClosure(A).closureId, "CLS-2026-0001"); // seed tidak dimuat dua kali
  } finally { store.close(); rmSync(file, { force: true }); }
});
