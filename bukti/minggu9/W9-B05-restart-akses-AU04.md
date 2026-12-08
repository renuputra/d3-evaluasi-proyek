# Audit tetap ada setelah restart, hak baca, dan ubah/hapus ditolak (AU-04)

- Dibuat: 2026-12-01T13:56:56+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: (tidak tersedia: bukan repo git)
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Kasus: AU-04. Server dimatikan dan dinyalakan lagi (berkas SQLite sama). Peristiwa audit proyek A sebelum restart: 9.

### Setelah restart: GET audit-events proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-5f8216c5`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "total": 9,
  "items": [
    {
      "eventId": "AUD-581db685-701c-4a68-90d6-fb7f18022e4f",
      "sequence": 1,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "checklist.updated",
      "entityType": "checklist_item",
      "entityId": "CLS-2026-0001:FD-01",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "done": false,
        "doneAt": null,
        "uatStatus": "not_submitted"
      },
      "after": {
        "done": true,
        "doneAt": "2026-12-01T13:56:56+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": "Deliverable final diterima klien",
      "requestId": "REQ-W9-AU01",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-065742f2-ebb8-4509-83a6-bc67d4518045",
      "sequence": 2,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "checklist.updated",
      "entityType": "checklist_item",
      "entityId": "CLS-2026-0001:DOC-01",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "done": false,
        "doneAt": null,
        "uatStatus": "not_submitted"
      },
      "after": {
        "done": true,
        "doneAt": "2026-12-01T13:56:56+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-76c9910e",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-db30c4be-32ad-4aad-b487-ad6f3dd306e8",
      "sequence": 3,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "checklist.updated",
      "entityType": "checklist_item",
      "entityId": "CLS-2026-0001:HND-01",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "done": false,
        "doneAt": null,
        "uatStatus": "not_submitted"
      },
      "after": {
        "done": true,
        "doneAt": "2026-12-01T13:56:56+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-f49d1074",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-62c41f1e-2dea-4832-a2c9-ac1294ad2b14",
      "sequence": 4,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "checklist.updated",
      "entityType": "checklist_item",
      "entityId": "CLS-2026-0001:CLS-01",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "done": false,
        "doneAt": null,
        "uatStatus": "not_submitted"
      },
      "after": {
        "done": true,
        "doneAt": "2026-12-01T13:56:56+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-6aba7d0d",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-609c727e-a15a-4ae5-bec6-5e4df80c7b5c",
      "sequence": 5,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "checklist.updated",
      "entityType": "checklist_item",
      "entityId": "CLS-2026-0001:UAT-01",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "done": false,
        "doneAt": null,
        "uatStatus": "not_submitted"
      },
      "after": {
        "done": true,
        "doneAt": "2026-12-01T13:56:56+07:00",
        "uatStatus": "approved"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-fbcae47f",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-6b3c7c6f-ef6a-4603-932c-8a3f74fd91a3",
      "sequence": 6,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "closure.status_changed",
      "entityType": "closure",
      "entityId": "CLS-2026-0001",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "status": null,
        "handoverDate": null,
        "closedAt": null,
        "uatStatus": "approved"
      },
      "after": {
        "status": "ready_to_close",
        "handoverDate": null,
        "closedAt": null,
        "uatStatus": "approved"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "REQ-W9-AU02-1",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-315f17e4-7806-4fb5-b23f-60f338db9f11",
      "sequence": 7,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "closure.status_changed",
      "entityType": "closure",
      "entityId": "CLS-2026-0001",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "status": "ready_to_close",
        "handoverDate": null,
        "closedAt": null,
        "uatStatus": "approved"
      },
      "after": {
        "status": "approved",
        "handoverDate": null,
        "closedAt": null,
        "uatStatus": "approved"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "REQ-W9-AU02-2",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-f48608a1-90a3-4de3-b53b-6b6b7f1cd2c6",
      "sequence": 8,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "closure.status_changed",
      "entityType": "closure",
      "entityId": "CLS-2026-0001",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "status": "approved",
        "handoverDate": null,
        "closedAt": null,
        "uatStatus": "approved"
      },
      "after": {
        "status": "handed_over",
        "handoverDate": "2026-12-01",
        "closedAt": null,
        "uatStatus": "approved"
      },
      "outcome": "success",
      "reason": "Serah terima dokumen dan deliverable",
      "requestId": "REQ-W9-AU02-3",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-3422417a-2ea0-40ab-b973-669bb78e0107",
      "sequence": 9,
      "occurredAt": "2026-12-01T13:56:56+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "closure.status_changed",
      "entityType": "closure",
      "entityId": "CLS-2026-0001",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "status": "handed_over",
        "handoverDate": "2026-12-01",
        "closedAt": null,
        "uatStatus": "approved"
      },
      "after": {
        "status": "closed",
        "handoverDate": "2026-12-01",
        "closedAt": "2026-12-01T13:56:56+07:00",
        "uatStatus": "approved"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "REQ-W9-AU02-4",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    }
  ]
}
```

Pencocokan: eventId sama persis dengan sebelum restart = true.

### Akses: PM lain membaca audit proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: Bearer *** (Sari Contoh (PM, active))
```

Respons **HTTP 403**, header X-Request-Id: `req-74961a89`
```json
{
  "code": "FORBIDDEN",
  "message": "Pengguna bukan PM proyek ini"
}
```

### Akses: tenaga ahli membaca audit proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: Bearer *** (Budi Contoh (SPECIALIST, active))
```

Respons **HTTP 403**, header X-Request-Id: `req-550ae429`
```json
{
  "code": "FORBIDDEN",
  "message": "Pengguna bukan PM proyek ini"
}
```

### Akses: tanpa token

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: (tidak ada)
```

Respons **HTTP 401**, header X-Request-Id: `req-6c705934`
```json
{
  "code": "UNAUTHORIZED",
  "message": "Token tidak ada atau tidak sah"
}
```

### Ubah/hapus lewat API: PATCH audit-events

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```
Isi permintaan:
```json
{}
```

Respons **HTTP 405**, header X-Request-Id: `req-f9735629`
```json
{
  "code": "METHOD_NOT_ALLOWED",
  "message": "Metode tidak diizinkan pada endpoint ini"
}
```

### Ubah/hapus lewat API: DELETE audit-events

```
DELETE /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 405**, header X-Request-Id: `req-183b3648`
```json
{
  "code": "METHOD_NOT_ALLOWED",
  "message": "Metode tidak diizinkan pada endpoint ini"
}
```

Ubah/hapus langsung pada berkas database (trigger append-only):
```
UPDATE audit_events SET actor_id = 'x'  -> ditolak: audit_events bersifat append-only: UPDATE ditolak
DELETE FROM audit_events               -> ditolak: audit_events bersifat append-only: DELETE ditolak
SELECT COUNT(*) FROM audit_events       -> 9
```

