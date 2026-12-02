import { randomUUID } from "node:crypto";
import { readFileSync } from "node:fs";

// Jejak audit: catatan aplikasi tentang tindakan yang MENGUBAH data penting (pembuatan closure,
// perubahan checklist/UAT, perubahan status closure). Catatan hanya ditambah (append-only).
// Percobaan yang ditolak tidak masuk audit; penolakan tercatat pada log akses (requestId yang sama).
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
export const SERVICE = { name: "d3-pelaporan-penutupan", version: pkg.version };

export const AUDIT_ACTIONS = ["closure.created", "checklist.updated", "closure.status_changed"];

// Membangun satu peristiwa audit dari permintaan yang sudah lolos autentikasi.
export function buildAuditEvent({ now, req, action, entityType, entityId, before, after, reason = null }) {
  return {
    eventId: `AUD-${randomUUID()}`,
    occurredAt: now,                               // waktu server, ISO 8601 +07:00
    actorId: req.identity.accountId,               // dari F-1, bukan dari isi request
    actorRole: req.identity.roleCode,
    action,
    entityType,
    entityId,
    projectId: req.params.projectId,
    before,
    after,
    outcome: "success",
    reason,
    requestId: req.id,                             // sama dengan header X-Request-Id dan log akses
    service: SERVICE.name,
    serviceVersion: SERVICE.version,
  };
}

// Hanya data minimal yang disalin: tidak ada token, kata sandi, atau data pribadi.
export const snapshotClosure = (c) => ({ status: c.status, handoverDate: c.handoverDate, closedAt: c.closedAt, uatStatus: c.uatStatus });
export const snapshotItem = (i, c) => ({ done: i.done, doneAt: i.doneAt, uatStatus: c.uatStatus });
