import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { createMockSources } from "../src/mock-sources.js";
import { createSources, parseProjectMap } from "../src/sources.js";
import { createStore } from "../src/store.js";
import { call, A } from "../testlib/helpers.js";

const listen = (server) => new Promise((resolve) => { const s = server.listen(0, () => resolve(s)); });
const url = (s) => `http://localhost:${s.address().port}`;

// E-5 tiruan: membalas dengan bentuk OpenAPI E-5 v0.3.0 dan merekam request yang diterima.
async function fakeE5(handler) {
  const seen = [];
  const server = await listen(http.createServer((req, res) => {
    seen.push({ path: req.url, authorization: req.headers.authorization });
    const [status, body] = handler(req);
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  }));
  return { server, seen };
}

const E5_OK = {
  projectId: "PRJ-2026-014", periodStart: "2026-10-01", periodEnd: "2026-10-31", generatedAt: "2026-11-02T01:00:00Z",
  riskIssues: [
    { riskIssueId: "55555555-5555-4555-8555-000000000001", type: "RISK", title: "Klien terlambat memberi data uji", description: "x", impactLevel: "MEDIUM", status: "OPEN", picAccountId: "acc-pm-0007", createdAt: "2026-10-23T02:00:00Z", closedAt: null, resolutionNote: null },
    { riskIssueId: "55555555-5555-4555-8555-000000000002", type: "ISSUE", title: "Server uji tidak dapat diakses", description: "y", impactLevel: null, status: "IN_PROGRESS", picAccountId: "acc-tl-0042", createdAt: "2026-10-27T02:00:00Z", closedAt: null, resolutionNote: null },
  ],
  changeLog: [],
};

async function run(e5Handler, sourceOpts, fn) {
  const { server: e5, seen } = await fakeE5(e5Handler);
  const mock = await listen(createMockSources());
  const sources = createSources({
    f1BaseUrl: url(mock), d1BaseUrl: url(mock), e5BaseUrl: url(e5), timeoutMs: 500, ...sourceOpts,
  });
  const app = await listen(createApp({ sources, store: createStore(), clock: () => "2026-10-21T10:00:00+07:00" }));
  const base = `${url(app)}/api/v1`;
  try { await fn(base, seen); } finally { for (const s of [app, mock, e5]) { s.closeAllConnections(); s.close(); } }
}

test("parseProjectMap membaca pasangan uuid=PRJ", () => {
  assert.deepEqual(parseProjectMap("a=PRJ-1, b = PRJ-2,,x"), { a: "PRJ-1", b: "PRJ-2" });
  assert.deepEqual(parseProjectMap(), {});
});

test("E-5 nyata: field riskIssueId dan impactLevel dipetakan, projectId dan token layanan dipakai", async () => {
  await run(() => [200, E5_OK], { e5Token: "mock-acc-pm-0007", e5ProjectMap: { [A]: "PRJ-2026-014" } }, async (base, seen) => {
    const r = await call(base, "GET", `/projects/${A}/monthly-reports/2026-10`);
    assert.equal(r.status, 200);
    assert.deepEqual(r.json.risks, [{ id: "55555555-5555-4555-8555-000000000001", title: "Klien terlambat memberi data uji", level: "MEDIUM", status: "OPEN" }]);
    assert.deepEqual(r.json.issues, [{ id: "55555555-5555-4555-8555-000000000002", title: "Server uji tidak dapat diakses", level: null, status: "IN_PROGRESS" }]);
    assert.equal(seen.length, 1);
    assert.match(seen[0].path, /^\/api\/v1\/projects\/PRJ-2026-014\/control-data\?periodStart=2026-10-01&periodEnd=2026-10-31$/);
    assert.equal(seen[0].authorization, "Bearer mock-acc-pm-0007");
  });
});

test("E-5 menolak (403/404): D-3 membalas 503 dengan sebab pada pesan", async () => {
  for (const status of [403, 404]) {
    await run(() => [status, { code: "X", message: "x" }], {}, async (base) => {
      const r = await call(base, "GET", `/projects/${A}/monthly-reports/2026-10`);
      assert.equal(r.status, 503);
      assert.equal(r.json.code, "DEPENDENCY_UNAVAILABLE");
      assert.match(r.json.message, new RegExp(`E-5 menolak permintaan \\(HTTP ${status}\\)`));
    });
  }
});

test("E-5 galat server (500): D-3 membalas 503", async () => {
  await run(() => [500, { code: "ERR", message: "x" }], {}, async (base) => {
    const r = await call(base, "GET", `/projects/${A}/monthly-reports/2026-10`);
    assert.equal(r.status, 503);
    assert.match(r.json.message, /E-5 membalas dengan kesalahan \(HTTP 500\)/);
  });
});
