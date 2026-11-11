import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { createApp } from "../src/app.js";
import { createMockSources } from "../src/mock-sources.js";
import { createSources } from "../src/sources.js";
import { createStore } from "../src/store.js";
import { accounts } from "../src/demo-tokens.js";
import { call, A, B } from "../testlib/helpers.js";

const listen = (server) => new Promise((resolve) => { const s = server.listen(0, () => resolve(s)); });
const url = (s) => `http://localhost:${s.address().port}`;

// D-1 tiruan dengan bentuk balasan D-1 nyata (diambil dari curl ke D-1, 9 Nov 2026).
const D1_A = "01924b1e-7f32-7a81-9b12-45e8a1234003";
const D1_B = "01924b1e-7f32-7a81-9b12-45e8a1234002";
const D1_PROJECTS = {
  [D1_A]: { projectId: D1_A, canonicalCode: null, projectName: "Revitalisasi Infrastruktur Jaringan Kantor Pusat", pmEmployeeId: "01929b4a-5f10-7a22-9d44-3c8f1b2e7a03", startDate: "2026-11-10", targetEndDate: "2027-03-31", status: "REVISI_HANDOVER" },
  [D1_B]: { projectId: D1_B, canonicalCode: null, projectName: "Integrasi Sistem Gudang", pmEmployeeId: "01929b4a-5f10-7a22-9d44-3c8f1b2e7a02", startDate: "2026-11-01", targetEndDate: "2027-02-28", status: "UNDER_REVIEW" },
};

test("D-1 nyata: ID dipetakan ke ID D-1 dan PM dicocokkan dengan employeeId akun", async () => {
  const seen = [];
  const d1 = await listen(http.createServer((req, res) => {
    seen.push(req.url);
    const p = D1_PROJECTS[req.url.split("/").pop()];
    res.writeHead(p ? 200 : 404, { "Content-Type": "application/json" });
    res.end(JSON.stringify(p ?? { code: "PROJECT_NOT_FOUND" }));
  }));
  const idOf = (name) => accounts.find((a) => a.name === name).accountId;
  const mock = await listen(createMockSources({ employeeMap: {
    [idOf("Dwi Contoh")]: D1_PROJECTS[D1_A].pmEmployeeId,
    [idOf("Sari Contoh")]: D1_PROJECTS[D1_B].pmEmployeeId,
  } }));
  const sources = createSources({ f1BaseUrl: url(mock), d1BaseUrl: url(d1), e5BaseUrl: url(mock), d1ProjectMap: { [A]: D1_A, [B]: D1_B }, timeoutMs: 500 });
  const app = await listen(createApp({ sources, store: createStore(), clock: () => "2026-10-21T10:00:00+07:00" }));
  const base = `${url(app)}/api/v1`;
  try {
    const ok = await call(base, "GET", `/projects/${A}/closure`);               // Dwi = PM proyek A (D-1: ...a03)
    assert.equal(ok.status, 200);
    assert.deepEqual(seen, [`/api/v1/projects/${D1_A}`]);
    const lain = await call(base, "GET", `/projects/${B}/closure`);              // Dwi bukan PM proyek B (D-1: ...a02)
    assert.equal(lain.status, 403);
    const sari = await call(base, "GET", `/projects/${B}/closure`, { token: "token-contoh-pm-lain" });
    assert.equal(sari.status, 200);
  } finally { for (const s of [app, mock, d1]) { s.closeAllConnections(); s.close(); } }
});
