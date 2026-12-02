import { createMockSources } from "../src/mock-sources.js";
import { createApp } from "../src/app.js";
import { createSources } from "../src/sources.js";
import { createStore } from "../src/store.js";
import { tokenOf } from "../src/demo-tokens.js";

export const A = "01924b1e-7f32-7a81-9b12-45e8a1234567";
export const B = "01924b1e-7f32-7a81-9b12-45e8a1234568";
const listen = (app) => new Promise((resolve) => { const s = app.listen(0, () => resolve(s)); });

// Peristiwa audit contoh untuk uji unit penyimpanan (tanpa lewat API).
export const fakeAudit = {
  eventId: "AUD-uji-0001", occurredAt: "2026-11-11T10:00:00+07:00", actorId: "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10", actorRole: "PM",
  action: "closure.created", entityType: "closure", entityId: "CLS-X", projectId: "P", before: null, after: { status: null },
  outcome: "success", reason: null, requestId: "req-uji", service: "d3-pelaporan-penutupan", serviceVersion: "0.7.0",
};

export async function startAll({ d1BaseUrl, f1BaseUrl, store, clock, accessLog } = {}) {
  const mock = await listen(createMockSources());
  const mockUrl = `http://localhost:${mock.address().port}`;
  const sources = createSources({ f1BaseUrl: f1BaseUrl ?? mockUrl, d1BaseUrl: d1BaseUrl ?? mockUrl, e5BaseUrl: mockUrl, timeoutMs: 500 });
  const app = await listen(createApp({ sources, store: store ?? createStore(), clock: clock ?? (() => "2026-10-21T10:00:00+07:00"), accessLog }));
  const base = `http://localhost:${app.address().port}/api/v1`;
  return {
    base,
    close() { for (const s of [app, mock]) { s.closeAllConnections(); s.close(); } },
  };
}

export async function call(base, method, path, { token = "token-contoh-pm", body, requestId } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${tokenOf(token)}` }), ...(body && { "Content-Type": "application/json" }), ...(requestId && { "X-Request-Id": requestId }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, json: await res.json().catch(() => null), requestId: res.headers.get("x-request-id") };
}
