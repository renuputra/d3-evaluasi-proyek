# Audit tetap ada setelah restart, hak baca, dan ubah/hapus ditolak (AU-04)

- Dibuat: 2026-12-01T15:14:19+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: (tidak tersedia: bukan repo git)
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Kasus: AU-04. Server dimatikan dan dinyalakan lagi (berkas SQLite sama). Peristiwa audit proyek A sebelum restart: 9.

### Setelah restart: GET audit-events proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-988294ae`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "total": 9,
  "items": [
    {
      "eventId": "AUD-11dfb107-f802-459e-ac83-5dc435cfdb4b",
      "sequence": 1,
      "occurredAt": "2026-12-01T15:14:19+07:00",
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
        "doneAt": "2026-12-01T15:14:19+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": "Deliverable final diterima klien",
      "requestId": "REQ-W9-AU01",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-235b87f2-1300-4e6e-9416-6485044ad945",
      "sequence": 2,
      "occurredAt": "2026-12-01T15:14:20+07:00",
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
        "doneAt": "2026-12-01T15:14:20+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-776b5da2",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-7dbbead6-96d2-4db2-ae48-ed7872425af6",
      "sequence": 3,
      "occurredAt": "2026-12-01T15:14:20+07:00",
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
        "doneAt": "2026-12-01T15:14:20+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-ccc04c00",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-5d9d9b60-3b2c-4ac9-96a2-cabb48b45f5a",
      "sequence": 4,
      "occurredAt": "2026-12-01T15:14:20+07:00",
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
        "doneAt": "2026-12-01T15:14:20+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-24b66b44",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-44d2ea06-f428-43e1-a4ba-035f252174c0",
      "sequence": 5,
      "occurredAt": "2026-12-01T15:14:20+07:00",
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
        "doneAt": "2026-12-01T15:14:20+07:00",
        "uatStatus": "approved"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "req-17a4f0b8",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    },
    {
      "eventId": "AUD-6b937e39-d7ce-4159-9949-4c639213b078",
      "sequence": 6,
      "occurredAt": "2026-12-01T15:14:20+07:00",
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
      "eventId": "AUD-2f8c31b5-d26d-4a63-a52e-f3d197df876d",
      "sequence": 7,
      "occurredAt": "2026-12-01T15:14:20+07:00",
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
      "eventId": "AUD-1b6d7415-2f51-4991-8ee6-c371bf6d7eca",
      "sequence": 8,
      "occurredAt": "2026-12-01T15:14:20+07:00",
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
      "eventId": "AUD-01bb3b3d-5036-47c8-8ab3-1f02e3679233",
      "sequence": 9,
      "occurredAt": "2026-12-01T15:14:20+07:00",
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
        "closedAt": "2026-12-01T15:14:20+07:00",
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

Respons **HTTP 403**, header X-Request-Id: `req-39709af4`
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

Respons **HTTP 403**, header X-Request-Id: `req-ddc68710`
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

Respons **HTTP 401**, header X-Request-Id: `req-16b0b3f5`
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

Respons **HTTP 405**, header X-Request-Id: `req-1e0b61fc`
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

Respons **HTTP 405**, header X-Request-Id: `req-023a50ce`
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

