import { test } from "node:test";
import assert from "node:assert/strict";
import { startAll, call, A } from "../testlib/helpers.js";
import { accounts, makeToken } from "../src/demo-tokens.js";

const PM = accounts.find((a) => a.alias === "token-contoh-pm");

test("akun nonaktif dengan token yang sah ditolak 403 FORBIDDEN", async () => {
  const ctx = await startAll();
  try {
    const r = await call(ctx.base, "GET", `/projects/${A}/closure`, { token: "token-contoh-akun-nonaktif" });
    assert.equal(r.status, 403);
    assert.equal(r.json.code, "FORBIDDEN");
  } finally { ctx.close(); }
});

test("token dengan klaim akunId yang dipalsukan ditolak 401 (F-1 yang menolak)", async () => {
  const ctx = await startAll();
  try {
    const forged = makeToken(PM).replace(/\.[^.]+$/, ".tanda-tangan-palsu");
    assert.equal((await call(ctx.base, "GET", `/projects/${A}/closure`, { token: forged })).status, 401);
    const unknownAccount = makeToken({ accountId: "01929b4a-0000-7000-8000-000000000000", roleCode: "PM" });
    assert.equal((await call(ctx.base, "GET", `/projects/${A}/closure`, { token: unknownAccount })).status, 401);
    assert.equal((await call(ctx.base, "GET", `/projects/${A}/closure`, { token: "bukan.jwt" })).status, 401);
  } finally { ctx.close(); }
});

test("F-1 tidak dapat dihubungi: D-3 membalas 503 DEPENDENCY_UNAVAILABLE", async () => {
  const ctx = await startAll({ f1BaseUrl: "http://localhost:1" });
  try {
    const r = await call(ctx.base, "GET", `/projects/${A}/closure`);
    assert.equal(r.status, 503);
    assert.match(r.json.message, /F-1/);
  } finally { ctx.close(); }
});
