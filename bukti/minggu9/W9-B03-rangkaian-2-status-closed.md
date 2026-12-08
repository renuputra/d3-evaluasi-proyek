# Rangkaian bukti perubahan 2: status closure sampai closed (TC-04, TC-07, AU-02)

- Dibuat: 2026-12-01T13:56:56+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: (tidak tersedia: bukan repo git)
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Kasus: TC-04 dan TC-07 (BR-02 dan BR-03 berhasil), AU-02. Aktor: Dwi Contoh. Objek: closure CLS-2026-0001 (proyek A).

### Persiapan: centang DOC-01

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/checklist/DOC-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
```
Isi permintaan:
```json
{
  "done": true
}
```

Respons **HTTP 200**, header X-Request-Id: `req-76c9910e`
```json
{
  "itemCode": "DOC-01",
  "category": "documentation",
  "done": true,
  "doneAt": "2026-12-01T13:56:56+07:00",
  "uatResult": null,
  "checklistProgress": 40,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-01T13:56:56+07:00"
}
```

### Persiapan: centang HND-01

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/checklist/HND-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
```
Isi permintaan:
```json
{
  "done": true
}
```

Respons **HTTP 200**, header X-Request-Id: `req-f49d1074`
```json
{
  "itemCode": "HND-01",
  "category": "handover",
  "done": true,
  "doneAt": "2026-12-01T13:56:56+07:00",
  "uatResult": null,
  "checklistProgress": 60,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-01T13:56:56+07:00"
}
```

### Persiapan: centang CLS-01

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/checklist/CLS-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
```
Isi permintaan:
```json
{
  "done": true
}
```

Respons **HTTP 200**, header X-Request-Id: `req-6aba7d0d`
```json
{
  "itemCode": "CLS-01",
  "category": "closure",
  "done": true,
  "doneAt": "2026-12-01T13:56:56+07:00",
  "uatResult": null,
  "checklistProgress": 80,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-01T13:56:56+07:00"
}
```

### Persiapan: UAT disetujui klien (dicatat PM)

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/checklist/UAT-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
```
Isi permintaan:
```json
{
  "done": true,
  "uatResult": "approved"
}
```

Respons **HTTP 200**, header X-Request-Id: `req-fbcae47f`
```json
{
  "itemCode": "UAT-01",
  "category": "uat_approval",
  "done": true,
  "doneAt": "2026-12-01T13:56:56+07:00",
  "uatResult": "approved",
  "checklistProgress": 100,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-01T13:56:56+07:00"
}
```

### Sebelum tindakan: GET closure proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-f30fd844`
```json
{
  "closureId": "CLS-2026-0001",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "status": null,
  "contractEndDate": "2026-12-15",
  "checklistTargetDate": "2026-12-08",
  "checklist": [
    {
      "itemCode": "FD-01",
      "category": "final_deliverable",
      "label": "Final deliverable lengkap dan diterima",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    },
    {
      "itemCode": "UAT-01",
      "category": "uat_approval",
      "label": "Persetujuan UAT klien",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    },
    {
      "itemCode": "DOC-01",
      "category": "documentation",
      "label": "Dokumen administrasi dan teknis lengkap",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    },
    {
      "itemCode": "HND-01",
      "category": "handover",
      "label": "Dokumen handover diserahkan ke klien",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    },
    {
      "itemCode": "CLS-01",
      "category": "closure",
      "label": "Closure report disusun",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    }
  ],
  "checklistProgress": 100,
  "uatStatus": "approved",
  "handoverDate": null,
  "closedAt": null,
  "lessonsLearned": null,
  "updatedAt": "2026-12-01T13:56:56+07:00"
}
```

Nilai awal: status = null; progress = 100.

### Tindakan: ubah status menjadi ready_to_close

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/status
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU02-1
```
Isi permintaan:
```json
{
  "targetStatus": "ready_to_close"
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-AU02-1`
```json
{
  "closureId": "CLS-2026-0001",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "previousStatus": null,
  "status": "ready_to_close",
  "changedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "changedAt": "2026-12-01T13:56:56+07:00",
  "closedAt": null
}
```

### Tindakan: ubah status menjadi approved

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/status
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU02-2
```
Isi permintaan:
```json
{
  "targetStatus": "approved"
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-AU02-2`
```json
{
  "closureId": "CLS-2026-0001",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "previousStatus": "ready_to_close",
  "status": "approved",
  "changedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "changedAt": "2026-12-01T13:56:56+07:00",
  "closedAt": null
}
```

### Tindakan: ubah status menjadi handed_over

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/status
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU02-3
```
Isi permintaan:
```json
{
  "targetStatus": "handed_over",
  "handoverDate": "2026-12-01",
  "note": "Serah terima dokumen dan deliverable"
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-AU02-3`
```json
{
  "closureId": "CLS-2026-0001",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "previousStatus": "approved",
  "status": "handed_over",
  "changedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "changedAt": "2026-12-01T13:56:56+07:00",
  "closedAt": null
}
```

### Tindakan: ubah status menjadi closed

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/status
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU02-4
```
Isi permintaan:
```json
{
  "targetStatus": "closed"
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-AU02-4`
```json
{
  "closureId": "CLS-2026-0001",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "previousStatus": "handed_over",
  "status": "closed",
  "changedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "changedAt": "2026-12-01T13:56:56+07:00",
  "closedAt": "2026-12-01T13:56:56+07:00"
}
```

### Sesudah tindakan: GET closure proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-e77b62f4`
```json
{
  "closureId": "CLS-2026-0001",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "status": "closed",
  "contractEndDate": "2026-12-15",
  "checklistTargetDate": "2026-12-08",
  "checklist": [
    {
      "itemCode": "FD-01",
      "category": "final_deliverable",
      "label": "Final deliverable lengkap dan diterima",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    },
    {
      "itemCode": "UAT-01",
      "category": "uat_approval",
      "label": "Persetujuan UAT klien",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    },
    {
      "itemCode": "DOC-01",
      "category": "documentation",
      "label": "Dokumen administrasi dan teknis lengkap",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    },
    {
      "itemCode": "HND-01",
      "category": "handover",
      "label": "Dokumen handover diserahkan ke klien",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    },
    {
      "itemCode": "CLS-01",
      "category": "closure",
      "label": "Closure report disusun",
      "done": true,
      "doneAt": "2026-12-01T13:56:56+07:00"
    }
  ],
  "checklistProgress": 100,
  "uatStatus": "approved",
  "handoverDate": "2026-12-01",
  "closedAt": "2026-12-01T13:56:56+07:00",
  "lessonsLearned": null,
  "updatedAt": "2026-12-01T13:56:56+07:00"
}
```

Nilai akhir: status = closed; closedAt = 2026-12-01T13:56:56+07:00.

### Catatan audit: GET audit-events (filter perubahan status)

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events?action=closure.status_changed
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-f11f7ff9`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "total": 4,
  "items": [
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

Pencocokan: null -> ready_to_close [REQ-W9-AU02-1]; ready_to_close -> approved [REQ-W9-AU02-2]; approved -> handed_over [REQ-W9-AU02-3]; handed_over -> closed [REQ-W9-AU02-4]. closedAt pada audit = closedAt respons (true).

