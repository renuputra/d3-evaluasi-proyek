// Pembuktian jejak audit (tugas minggu 9): AU-01 sampai AU-06.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createStore } from "../src/store.js";
import { createSqliteStore } from "../src/sqlite-store.js";
import { startAll, call, A, B } from "../testlib/helpers.js";

const DWI = "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10";
const T1 = "2026-12-01T10:00:00+07:00";
const T2 = "2026-12-01T10:05:00+07:00";
const tmp = () => join(mkdtempSync(join(tmpdir(), "d3-audit-")), "d3.sqlite");

async function withServer(opts, fn) {
  let now = T1;
  const logs = [];
  const ctx = await startAll({ clock: () => now, accessLog: (e) => logs.push(e), ...opts });
  const api = (m, p, o) => call(ctx.base, m, p, o);
  const events = async (id, q = "") => (await api("GET", `/projects/${id}/audit-events${q}`)).json;
  const patchItem = (id, code, body, o) => api("PATCH", `/projects/${id}/closure/checklist/${code}`, { body, ...o });
  const patchStatus = (id, body, o) => api("PATCH", `/projects/${id}/closure/status`, { body, ...o });
  try { await fn({ api, events, patchItem, patchStatus, logs, setNow: (t) => { now = t; } }); } finally { ctx.close(); }
}
const doneAll = async (patchItem, id) => {
  for (const c of ["FD-01", "DOC-01", "HND-01", "CLS-01"]) await patchItem(id, c, { done: true });
  await patchItem(id, "UAT-01", { done: true, uatResult: "approved" });
};

test("AU-01 perubahan #1: centang checklist tercatat lengkap dan terhubung ke requestId", () => withServer({}, async ({ patchItem, events }) => {
  const r = await patchItem(A, "FD-01", { done: true, evidenceNote: "Deliverable diterima klien" }, { requestId: "REQ-AU01" });
  assert.equal(r.status, 200);
  assert.equal(r.requestId, "REQ-AU01");
  const list = await events(A);
  assert.equal(list.total, 1);
  const e = list.items[0];
  assert.match(e.eventId, /^AUD-[0-9a-f-]{36}$/);
  assert.equal(e.sequence, 1);
  assert.equal(e.occurredAt, T1);
  assert.equal(e.actorId, DWI);
  assert.equal(e.actorRole, "PM");
  assert.equal(e.action, "checklist.updated");
  assert.equal(e.entityType, "checklist_item");
  assert.equal(e.entityId, "CLS-2026-0001:FD-01");
  assert.equal(e.projectId, A);
  assert.deepEqual(e.before, { done: false, doneAt: null, uatStatus: "not_submitted" });
  assert.deepEqual(e.after, { done: true, doneAt: T1, uatStatus: "not_submitted" });
  assert.equal(e.outcome, "success");
  assert.equal(e.reason, "Deliverable diterima klien");
  assert.equal(e.requestId, "REQ-AU01");
  assert.equal(e.service, "d3-pelaporan-penutupan");
  assert.doesNotMatch(JSON.stringify(list), /Bearer|eyJ|Authorization/); // tidak ada token pada audit
}));

test("AU-02 perubahan #2: perubahan status sampai closed tercatat berurutan dengan nilai sebelum dan sesudah", () => withServer({}, async ({ patchItem, patchStatus, events, setNow }) => {
  await doneAll(patchItem, A);
  const steps = [["ready_to_close", {}], ["approved", {}], ["handed_over", { handoverDate: "2026-10-28", note: "Serah terima dokumen" }], ["closed", {}]];
  let n = 0;
  for (const [t, extra] of steps) {
    setNow(`2026-12-01T11:0${++n}:00+07:00`);
    const r = await patchStatus(A, { targetStatus: t, ...extra }, { requestId: `REQ-AU02-${t}` });
    assert.equal(r.status, 200);
  }
  const list = await events(A, "?action=closure.status_changed");
  assert.equal(list.total, 4);
  assert.deepEqual(list.items.map((e) => [e.before.status, e.after.status]), [[null, "ready_to_close"], ["ready_to_close", "approved"], ["approved", "handed_over"], ["handed_over", "closed"]]);
  assert.deepEqual(list.items.map((e) => e.requestId), ["REQ-AU02-ready_to_close", "REQ-AU02-approved", "REQ-AU02-handed_over", "REQ-AU02-closed"]);
  assert.equal(list.items[2].reason, "Serah terima dokumen");
  assert.equal(list.items[2].after.handoverDate, "2026-10-28");
  assert.equal(list.items[3].after.closedAt, "2026-12-01T11:04:00+07:00"); // penutupan proyek
  assert.ok(list.items.every((e) => e.actorId === DWI && e.entityId === "CLS-2026-0001"));
  const all = await events(A);
  assert.equal(all.total, 9); // 5 checklist + 4 status
  assert.deepEqual(all.items.map((e) => e.sequence), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal((await events(A, "?order=desc&limit=2")).items[0].sequence, 9);
}));

test("AU-03 penolakan: peran tanpa izin dan transisi tidak sah tidak mengubah data dan tidak membuat audit sukses", () => withServer({}, async ({ api, patchItem, patchStatus, events, logs }) => {
  await patchItem(B, "HND-01", { done: true }); // satu perubahan sah sebagai pembanding
  const closureBefore = (await api("GET", `/projects/${B}/closure`)).json;
  const auditBefore = await events(B);
  assert.equal(auditBefore.total, 1);

  const forbidden = await patchItem(B, "CLS-01", { done: false }, { token: "token-contoh-pm-lain", requestId: "REQ-AU03-403" });
  const incomplete = await patchStatus(B, { targetStatus: "ready_to_close" }, { requestId: "REQ-AU03-409" });
  assert.equal(forbidden.status, 403);
  assert.equal(incomplete.status, 409);

  assert.deepEqual((await api("GET", `/projects/${B}/closure`)).json, closureBefore);
  assert.deepEqual(await events(B), auditBefore);
  // Penolakan terlihat pada log akses (bukan pada audit), dengan requestId yang sama.
  const rejected = logs.filter((l) => l.requestId.startsWith("REQ-AU03"));
  assert.deepEqual(rejected.map((l) => [l.requestId, l.status, l.errorCode]), [["REQ-AU03-403", 403, "FORBIDDEN"], ["REQ-AU03-409", 409, "CHECKLIST_INCOMPLETE"]]);
  assert.equal(rejected[1].actorId, DWI);
}));

test("AU-04 SQLite: audit terbaca setelah restart; pembaca dibatasi; ubah/hapus ditolak (API 405 dan trigger database)", async () => {
  const file = tmp();
  let store = createSqliteStore(file);
  let firstIds;
  await withServer({ store }, async ({ patchItem, patchStatus, events }) => {
    await doneAll(patchItem, A);
    await patchStatus(A, { targetStatus: "ready_to_close" }, { requestId: "REQ-AU04" });
    firstIds = (await events(A)).items.map((e) => e.eventId);
    assert.equal(firstIds.length, 6);
  });
  store.close();

  store = createSqliteStore(file); // "server dijalankan ulang"
  try {
    await withServer({ store }, async ({ api, events }) => {
      const list = await events(A);
      assert.deepEqual(list.items.map((e) => e.eventId), firstIds);
      assert.equal(list.items.at(-1).requestId, "REQ-AU04");
      assert.deepEqual(list.items.at(-1).before, { status: null, handoverDate: null, closedAt: null, uatStatus: "approved" });
      // Hak baca: hanya PM proyek.
      assert.equal((await api("GET", `/projects/${A}/audit-events`, { token: "token-contoh-pm-lain" })).status, 403);
      assert.equal((await api("GET", `/projects/${A}/audit-events`, { token: "token-contoh-tenaga-ahli" })).status, 403);
      assert.equal((await api("GET", `/projects/${A}/audit-events`, { token: null })).status, 401);
      // Tidak ada operasi ubah/hapus lewat API.
      for (const m of ["PATCH", "PUT", "DELETE", "POST"]) {
        const r = await api(m, `/projects/${A}/audit-events`, { body: m === "DELETE" ? undefined : {} });
        assert.equal(r.status, 405, m);
      }
      assert.equal((await events(A)).total, 6);
    });
  } finally { store.close(); }

  // Langsung ke berkas database: trigger menolak UPDATE dan DELETE.
  const db = new DatabaseSync(file);
  try {
    assert.throws(() => db.exec("UPDATE audit_events SET actor_id = 'x'"), /append-only/);
    assert.throws(() => db.exec("DELETE FROM audit_events"), /append-only/);
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM audit_events").get().n, 6);
  } finally { db.close(); rmSync(file, { force: true }); }
});

for (const [nama, make] of [
  ["memori", (hooks) => createStore({ hooks })],
  ["SQLite", (hooks) => createSqliteStore(":memory:", { hooks })],
]) {
  test(`AU-05 kegagalan penulisan audit (${nama}): perubahan dibatalkan (rollback), lalu berhasil setelah pulih`, async () => {
    let fail = true;
    const store = make({ beforeAuditWrite: () => { if (fail) throw new Error("simulasi: penulisan audit gagal"); } });
    await withServer({ store }, async ({ api, patchItem, events }) => {
      const r = await patchItem(A, "FD-01", { done: true });
      assert.equal(r.status, 500);
      const closure = (await api("GET", `/projects/${A}/closure`)).json;
      assert.equal(closure.checklistProgress, 0);
      assert.equal(closure.checklist.find((i) => i.itemCode === "FD-01").done, false);
      assert.equal((await events(A)).total, 0);
      fail = false; // pemulihan: permintaan yang sama diulang
      assert.equal((await patchItem(A, "FD-01", { done: true })).status, 200);
      assert.equal((await events(A)).total, 1);
      assert.equal((await api("GET", `/projects/${A}/closure`)).json.checklistProgress, 20);
    });
    store.close?.();
  });
}

test("AU-06 permintaan diulang: perubahan, waktu selesai, dan audit tidak ganda", () => withServer({}, async ({ patchItem, patchStatus, events, setNow }) => {
  const first = await patchItem(A, "FD-01", { done: true });
  setNow(T2);
  const again = await patchItem(A, "FD-01", { done: true });
  assert.equal(again.status, 200);
  assert.equal(again.json.doneAt, first.json.doneAt); // v0.6.0: berubah menjadi waktu pengulangan (BUG-W9-01)
  assert.equal((await events(A)).total, 1);

  await doneAll(patchItem, A);
  const s1 = await patchStatus(A, { targetStatus: "ready_to_close" });
  setNow("2026-12-01T10:10:00+07:00");
  const s2 = await patchStatus(A, { targetStatus: "ready_to_close" });
  assert.deepEqual(s2.json, s1.json);
  const list = await events(A, "?action=closure.status_changed");
  assert.equal(list.total, 1);
}));

test("audit pembuatan closure: closure.created tercatat dengan nilai sesudah dan before null", () => withServer({}, async ({ api, events }) => {
  const C = "01924b1e-7f32-7a81-9b12-45e8a1234569";
  assert.equal((await api("POST", `/projects/${C}/closure`, { body: { contractEndDate: "2026-12-31" } })).status, 201);
  const e = (await events(C)).items[0];
  assert.equal(e.action, "closure.created");
  assert.equal(e.before, null);
  assert.equal(e.after.contractEndDate, "2026-12-31");
  assert.equal(e.entityId, "CLS-2026-0003");
}));
