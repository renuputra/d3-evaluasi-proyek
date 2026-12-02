// Pengujian aturan bisnis D-3 (tugas minggu 9): 4 aturan x (berhasil, ditolak, batas) = 12 kasus.
// Setiap kasus memakai server dan penyimpanan baru agar tidak bergantung pada kasus lain.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startAll, call, A, B } from "../testlib/helpers.js";

const C = "01924b1e-7f32-7a81-9b12-45e8a1234569"; // proyek C: startDate 2026-10-25, belum punya closure
const DWI = "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10"; // accountId PM proyek A, B, C

async function withServer(fn) {
  const ctx = await startAll();
  const api = (m, p, o) => call(ctx.base, m, p, o);
  const check = (id, code, body = { done: true }, o) => api("PATCH", `/projects/${id}/closure/checklist/${code}`, { body, ...o });
  const status = (id, body, o) => api("PATCH", `/projects/${id}/closure/status`, { body, ...o });
  const state = async (id) => ({ closure: (await api("GET", `/projects/${id}/closure`)).json, auditTotal: (await api("GET", `/projects/${id}/audit-events`)).json.total });
  const completeAll = async (id, skip = []) => {
    for (const c of ["FD-01", "DOC-01", "HND-01", "CLS-01"]) if (!skip.includes(c)) assert.equal((await check(id, c)).status, 200);
    if (!skip.includes("UAT-01")) assert.equal((await check(id, "UAT-01", { done: true, uatResult: "approved" })).status, 200);
  };
  try { await fn({ api, check, status, state, completeAll }); } finally { ctx.close(); }
}

// ---------- BR-01: hanya PM proyek yang aktif boleh mengubah closure ----------
test("TC-01 BR-01 berhasil: PM proyek mencentang checklist", () => withServer(async ({ check, api }) => {
  const r = await check(A, "FD-01");
  assert.equal(r.status, 200);
  assert.equal(r.json.done, true);
  assert.equal(r.json.updatedBy, DWI);
  assert.equal((await api("GET", `/projects/${A}/closure`)).json.checklistProgress, 20);
}));

test("TC-02 BR-01 ditolak: PM proyek lain (Sari) ditolak 403 dan data tetap", () => withServer(async ({ check, state }) => {
  const before = await state(A);
  const r = await check(A, "FD-01", { done: true }, { token: "token-contoh-pm-lain" });
  assert.equal(r.status, 403);
  assert.equal(r.json.code, "FORBIDDEN");
  assert.deepEqual(await state(A), before);
}));

test("TC-03 BR-01 batas: akun berperan PM tetapi nonaktif (Rina) ditolak 403", () => withServer(async ({ check, state }) => {
  const before = await state(A);
  const r = await check(A, "FD-01", { done: true }, { token: "token-contoh-akun-nonaktif" });
  assert.equal(r.status, 403);
  assert.equal(r.json.message, "Akun tidak aktif");
  assert.deepEqual(await state(A), before);
}));

// ---------- BR-02: ready_to_close hanya bila seluruh checklist selesai dan UAT approved ----------
test("TC-04 BR-02 berhasil: 5 dari 5 item selesai dan UAT approved -> ready_to_close", () => withServer(async ({ status, completeAll }) => {
  await completeAll(A);
  const r = await status(A, { targetStatus: "ready_to_close" });
  assert.equal(r.status, 200);
  assert.equal(r.json.previousStatus, null);
  assert.equal(r.json.status, "ready_to_close");
}));

test("TC-05 BR-02 ditolak: 3 dari 5 item selesai (proyek B) -> 409 CHECKLIST_INCOMPLETE", () => withServer(async ({ status, state }) => {
  const before = await state(B);
  const r = await status(B, { targetStatus: "ready_to_close" });
  assert.equal(r.status, 409);
  assert.equal(r.json.code, "CHECKLIST_INCOMPLETE");
  assert.match(r.json.details[0].reason, /UAT-01, HND-01/);
  assert.deepEqual(await state(B), before);
}));

test("TC-06 BR-02 batas: tepat 1 item tersisa (CLS-01), UAT approved -> 409 dengan 1 item belum selesai", () => withServer(async ({ status, state, completeAll }) => {
  await completeAll(A, ["CLS-01"]);
  const before = await state(A);
  assert.equal(before.closure.checklistProgress, 80);
  const r = await status(A, { targetStatus: "ready_to_close" });
  assert.equal(r.status, 409);
  assert.equal(r.json.code, "CHECKLIST_INCOMPLETE");
  assert.match(r.json.message, /1 item belum selesai/);
  assert.match(r.json.details[0].reason, /CLS-01/);
  assert.deepEqual(await state(A), before);
}));

// ---------- BR-03: status berurutan dan closed bersifat final ----------
test("TC-07 BR-03 berhasil: ready_to_close -> approved", () => withServer(async ({ status, completeAll }) => {
  await completeAll(A);
  await status(A, { targetStatus: "ready_to_close" });
  const r = await status(A, { targetStatus: "approved" });
  assert.equal(r.status, 200);
  assert.equal(r.json.previousStatus, "ready_to_close");
  assert.equal(r.json.status, "approved");
}));

test("TC-08 BR-03 ditolak: melompat dari ready_to_close ke closed -> 409 INVALID_STATUS_TRANSITION", () => withServer(async ({ status, state, completeAll }) => {
  await completeAll(A);
  await status(A, { targetStatus: "ready_to_close" });
  const before = await state(A);
  const r = await status(A, { targetStatus: "closed" });
  assert.equal(r.status, 409);
  assert.equal(r.json.code, "INVALID_STATUS_TRANSITION");
  assert.deepEqual(await state(A), before);
  assert.equal(before.closure.status, "ready_to_close");
}));

test("TC-09 BR-03 batas: setelah closed, mundur ke approved dan ubah checklist ditolak 409", () => withServer(async ({ status, check, state, completeAll }) => {
  await completeAll(A);
  for (const [t, extra] of [["ready_to_close"], ["approved"], ["handed_over", { handoverDate: "2026-10-28" }], ["closed"]]) {
    assert.equal((await status(A, { targetStatus: t, ...extra })).status, 200);
  }
  const before = await state(A);
  assert.equal(before.closure.status, "closed");
  assert.equal((await status(A, { targetStatus: "approved" })).json.code, "INVALID_STATUS_TRANSITION");
  assert.equal((await check(A, "FD-01", { done: false })).json.code, "CLOSURE_ALREADY_CLOSED");
  assert.deepEqual(await state(A), before);
}));

// ---------- BR-04: tanggal kontrak selesai tidak boleh sebelum startDate proyek (C: 2026-10-25) ----------
test("TC-10 BR-04 berhasil: contractEndDate 2026-12-31 -> 201 dan closure dibuat", () => withServer(async ({ api }) => {
  const r = await api("POST", `/projects/${C}/closure`, { body: { contractEndDate: "2026-12-31" } });
  assert.equal(r.status, 201);
  assert.equal(r.json.contractEndDate, "2026-12-31");
  assert.equal(r.json.status, null);
}));

test("TC-11 BR-04 ditolak: contractEndDate 2026-10-24 (sehari sebelum startDate) -> 400, closure tidak dibuat", () => withServer(async ({ api }) => {
  const r = await api("POST", `/projects/${C}/closure`, { body: { contractEndDate: "2026-10-24" } });
  assert.equal(r.status, 400);
  assert.equal(r.json.code, "VALIDATION_ERROR");
  assert.equal(r.json.details[0].field, "contractEndDate");
  assert.equal((await api("GET", `/projects/${C}/closure`)).json.code, "CLOSURE_NOT_FOUND");
}));

test("TC-12 BR-04 batas: contractEndDate sama persis dengan startDate (2026-10-25) -> 201", () => withServer(async ({ api }) => {
  const r = await api("POST", `/projects/${C}/closure`, { body: { contractEndDate: "2026-10-25" } });
  assert.equal(r.status, 201);
  assert.equal(r.json.contractEndDate, "2026-10-25");
}));
