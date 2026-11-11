import { test } from "node:test";
import assert from "node:assert/strict";
import { startAll, call, A } from "../testlib/helpers.js";

const C = "01924b1e-7f32-7a81-9b12-45e8a1234569"; // proyek tanpa closure pada seed

test("buat closure lalu lihat dan ubah: ID konsisten dan perubahan tersimpan", async () => {
  const ctx = await startAll();
  try {
    const created = await call(ctx.base, "POST", `/projects/${C}/closure`, { body: { contractEndDate: "2027-06-30" } });
    assert.equal(created.status, 201);
    assert.equal(created.json.status, null);
    assert.equal(created.json.checklistProgress, 0);
    assert.equal(created.json.checklistTargetDate, "2027-06-23"); // H-7
    assert.equal(created.json.checklist.length, 5);
    const id = created.json.closureId;

    const read = await call(ctx.base, "GET", `/projects/${C}/closure`);
    assert.equal(read.json.closureId, id);

    const changed = await call(ctx.base, "PATCH", `/projects/${C}/closure/checklist/FD-01`, { body: { done: true } });
    assert.equal(changed.status, 200);
    assert.equal(changed.json.checklistProgress, 20);

    const again = await call(ctx.base, "GET", `/projects/${C}/closure`);
    assert.equal(again.json.closureId, id);
    assert.equal(again.json.checklistProgress, 20);
    assert.equal(again.json.checklist.find((i) => i.itemCode === "FD-01").done, true);
  } finally { ctx.close(); }
});

test("tanggal kontrak kosong memakai targetEndDate dari D-1", async () => {
  const ctx = await startAll();
  try {
    const r = await call(ctx.base, "POST", `/projects/${C}/closure`);
    assert.equal(r.status, 201);
    assert.equal(r.json.contractEndDate, "2027-05-31");
  } finally { ctx.close(); }
});

test("buat closure ditolak: tanggal sebelum startDate (400), sudah ada (409), bukan PM (403), proyek tak dikenal (404), tanpa token (401)", async () => {
  const ctx = await startAll();
  try {
    const bad = await call(ctx.base, "POST", `/projects/${C}/closure`, { body: { contractEndDate: "2026-10-01" } });
    assert.equal(bad.status, 400);
    assert.equal(bad.json.code, "VALIDATION_ERROR");
    assert.equal(bad.json.details[0].field, "contractEndDate");
    assert.equal((await call(ctx.base, "GET", `/projects/${C}/closure`)).json.code, "CLOSURE_NOT_FOUND"); // tidak ada perubahan parsial

    const dup = await call(ctx.base, "POST", `/projects/${A}/closure`);
    assert.equal(dup.status, 409);
    assert.equal(dup.json.code, "CLOSURE_ALREADY_EXISTS");

    assert.equal((await call(ctx.base, "POST", `/projects/${C}/closure`, { token: "token-contoh-pm-lain" })).status, 403);
    assert.equal((await call(ctx.base, "POST", `/projects/01924b1e-7f32-7a81-9b12-45e8a9999999/closure`)).json.code, "PROJECT_NOT_FOUND");
    assert.equal((await call(ctx.base, "POST", `/projects/${C}/closure`, { token: "" })).status, 401);
  } finally { ctx.close(); }
});
