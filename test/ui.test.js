import { test } from "node:test";
import assert from "node:assert/strict";
import { startAll, call } from "../testlib/helpers.js";
import { PROJECTS } from "../public/config.js";

test("tampilan web dilayani di / dan memuat file pendukung", async () => {
  const ctx = await startAll();
  try {
    const origin = ctx.base.replace("/api/v1", "");
    for (const [path, type] of [["/", "text/html"], ["/app.js", "javascript"], ["/styles.css", "text/css"], ["/config.js", "javascript"]]) {
      const res = await fetch(origin + path);
      assert.equal(res.status, 200, path);
      assert.match(res.headers.get("content-type"), new RegExp(type), path);
    }
    assert.match(await (await fetch(origin + "/")).text(), /Penutupan proyek/);
  } finally {
    ctx.close();
  }
});

test("proyek dan token pada tampilan cocok dengan data seed", async () => {
  const ctx = await startAll();
  try {
    const pm = "token-contoh-pm";
    for (const p of PROJECTS.filter((x) => ["202601", "202602"].includes(x.code))) {
      const r = await call(ctx.base, "GET", `/projects/${p.id}/closure`, { token: pm });
      assert.equal(r.status, 200, p.id);
    }
    const c = PROJECTS.find((x) => x.code === "202603");
    const noClosure = await call(ctx.base, "GET", `/projects/${c.id}/closure`, { token: pm });
    assert.equal(noClosure.json.code, "CLOSURE_NOT_FOUND"); // proyek C sengaja belum punya closure (untuk uji buat)
    const unknown = await call(ctx.base, "GET", `/projects/${PROJECTS.find((x) => x.code === "uji 404").id}/closure`, { token: pm });
    assert.equal(unknown.status, 404);
    assert.equal(unknown.json.code, "PROJECT_NOT_FOUND");
  } finally {
    ctx.close();
  }
});
