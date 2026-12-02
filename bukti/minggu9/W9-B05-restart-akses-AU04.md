# Audit tetap ada setelah restart, hak baca, dan ubah/hapus ditolak (AU-04)

- Dibuat: 2026-12-02T20:23:42+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: 8f61ccc5a0ba641b4c1b628ddd2b90c0dc00669d
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Kasus: AU-04. Server dimatikan dan dinyalakan lagi (berkas SQLite sama). Peristiwa audit proyek A sebelum restart: 9.

### Setelah restart: GET audit-events proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-48e19d6f`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "total": 9,
  "items": [
    {
      "eventId": "AUD-08b89439-c938-480d-91b4-f56b938e80cd",
      "sequence": 1,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
        "doneAt": "2026-12-02T20:23:43+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": "Deliverable final diterima klien",
      "requestId": "REQ-W9-AU01",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-4a96fa68-fb7a-4668-bffa-dc65f6034912",
      "sequence": 2,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
        "doneAt": "2026-12-02T20:23:43+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-51f1e433",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-b8cef9c6-ac97-4325-9216-90c901437a5c",
      "sequence": 3,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
        "doneAt": "2026-12-02T20:23:43+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-31e684b7",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-f73f171b-cacb-42bf-8bf9-eb312209dc60",
      "sequence": 4,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
        "doneAt": "2026-12-02T20:23:43+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-827a585b",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-33ac286f-ae09-4c63-99b2-2b3ad5285031",
      "sequence": 5,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
        "doneAt": "2026-12-02T20:23:43+07:00",
        "uatStatus": "approved"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-5ce1c143",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-ac102141-04e3-4d03-9900-578d4f2564c8",
      "sequence": 6,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
      "eventId": "AUD-220c6e4e-2e3a-404b-bc5d-cbe16a5bbf65",
      "sequence": 7,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
      "eventId": "AUD-c308e45c-5783-47b0-8b41-508d78d70e80",
      "sequence": 8,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
      "eventId": "AUD-0b196887-f2a9-48da-8b87-8f08ec4f32d0",
      "sequence": 9,
      "occurredAt": "2026-12-02T20:23:43+07:00",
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
        "closedAt": "2026-12-02T20:23:43+07:00",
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

Respons **HTTP 403**, header X-Request-Id: `req-f513d0f8`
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

Respons **HTTP 403**, header X-Request-Id: `req-47220da4`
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

Respons **HTTP 401**, header X-Request-Id: `req-55d5f6d7`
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

Respons **HTTP 405**, header X-Request-Id: `req-cddfa414`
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

Respons **HTTP 405**, header X-Request-Id: `req-b21cc481`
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

