# Rangkaian bukti perubahan 1: pembaruan checklist (TC-01, AU-01)

- Dibuat: 2026-12-02T20:23:42+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: 8f61ccc5a0ba641b4c1b628ddd2b90c0dc00669d
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Kasus: TC-01 (BR-01 berhasil), AU-01. Aktor: Dwi Contoh (PM proyek A). Objek: item FD-01 pada closure CLS-2026-0001.

### Sebelum tindakan: GET closure proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-d8b601dc`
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
      "done": false,
      "doneAt": null
    },
    {
      "itemCode": "UAT-01",
      "category": "uat_approval",
      "label": "Persetujuan UAT klien",
      "done": false,
      "doneAt": null
    },
    {
      "itemCode": "DOC-01",
      "category": "documentation",
      "label": "Dokumen administrasi dan teknis lengkap",
      "done": false,
      "doneAt": null
    },
    {
      "itemCode": "HND-01",
      "category": "handover",
      "label": "Dokumen handover diserahkan ke klien",
      "done": false,
      "doneAt": null
    },
    {
      "itemCode": "CLS-01",
      "category": "closure",
      "label": "Closure report disusun",
      "done": false,
      "doneAt": null
    }
  ],
  "checklistProgress": 0,
  "uatStatus": "not_submitted",
  "handoverDate": null,
  "closedAt": null,
  "lessonsLearned": null,
  "updatedAt": "2026-10-20T09:00:00+07:00"
}
```

Nilai awal: FD-01 selesai = false; checklistProgress = 0.

### Tindakan: centang FD-01 (X-Request-Id dikirim PM)

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/checklist/FD-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU01
```
Isi permintaan:
```json
{
  "done": true,
  "evidenceNote": "Deliverable final diterima klien"
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-AU01`
```json
{
  "itemCode": "FD-01",
  "category": "final_deliverable",
  "done": true,
  "doneAt": "2026-12-02T20:23:43+07:00",
  "uatResult": null,
  "checklistProgress": 20,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-02T20:23:43+07:00"
}
```

### Sesudah tindakan: GET closure proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-6d2b3247`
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
      "doneAt": "2026-12-02T20:23:43+07:00"
    },
    {
      "itemCode": "UAT-01",
      "category": "uat_approval",
      "label": "Persetujuan UAT klien",
      "done": false,
      "doneAt": null
    },
    {
      "itemCode": "DOC-01",
      "category": "documentation",
      "label": "Dokumen administrasi dan teknis lengkap",
      "done": false,
      "doneAt": null
    },
    {
      "itemCode": "HND-01",
      "category": "handover",
      "label": "Dokumen handover diserahkan ke klien",
      "done": false,
      "doneAt": null
    },
    {
      "itemCode": "CLS-01",
      "category": "closure",
      "label": "Closure report disusun",
      "done": false,
      "doneAt": null
    }
  ],
  "checklistProgress": 20,
  "uatStatus": "not_submitted",
  "handoverDate": null,
  "closedAt": null,
  "lessonsLearned": null,
  "updatedAt": "2026-12-02T20:23:43+07:00"
}
```

Nilai akhir: FD-01 selesai = true; checklistProgress = 20.

### Catatan audit: GET audit-events proyek A

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-dfa01364`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "total": 1,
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
    }
  ]
}
```

Pencocokan: requestId permintaan = respons = audit (`REQ-W9-AU01` = `REQ-W9-AU01`); actorId audit = updatedBy respons (true); waktu audit = doneAt respons (true); eventId = `AUD-08b89439-c938-480d-91b4-f56b938e80cd`.

