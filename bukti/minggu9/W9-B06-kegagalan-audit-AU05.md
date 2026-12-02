# Kegagalan penulisan audit: perubahan dibatalkan (AU-05)

- Dibuat: 2026-12-02T20:23:42+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: 8f61ccc5a0ba641b4c1b628ddd2b90c0dc00669d
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Kasus: AU-05. Kegagalan penulisan audit disimulasikan (hook beforeAuditWrite melempar galat di dalam transaksi). Kebijakan: rollback, perubahan bisnis dibatalkan; PM mengulang permintaan setelah pulih.

### Sebelum: GET closure proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-6c971f75`
```json
{
  "closureId": "CLS-2026-0002",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "status": null,
  "contractEndDate": "2026-12-20",
  "checklistTargetDate": "2026-12-13",
  "checklist": [
    {
      "itemCode": "FD-01",
      "category": "final_deliverable",
      "label": "Final deliverable lengkap dan diterima",
      "done": true,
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
      "done": true,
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
      "done": true,
      "doneAt": null
    }
  ],
  "checklistProgress": 60,
  "uatStatus": "not_submitted",
  "handoverDate": null,
  "closedAt": null,
  "lessonsLearned": null,
  "updatedAt": "2026-10-20T09:00:00+07:00"
}
```

### Sebelum: GET audit proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-b2fdf256`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "total": 0,
  "items": []
}
```

### Tindakan saat penulisan audit gagal: centang HND-01 pada proyek B

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/checklist/HND-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU05-gagal
```
Isi permintaan:
```json
{
  "done": true
}
```

Respons **HTTP 500**, header X-Request-Id: `REQ-W9-AU05-gagal`

### Sesudah kegagalan: GET closure proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-0146479a`
```json
{
  "closureId": "CLS-2026-0002",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "status": null,
  "contractEndDate": "2026-12-20",
  "checklistTargetDate": "2026-12-13",
  "checklist": [
    {
      "itemCode": "FD-01",
      "category": "final_deliverable",
      "label": "Final deliverable lengkap dan diterima",
      "done": true,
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
      "done": true,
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
      "done": true,
      "doneAt": null
    }
  ],
  "checklistProgress": 60,
  "uatStatus": "not_submitted",
  "handoverDate": null,
  "closedAt": null,
  "lessonsLearned": null,
  "updatedAt": "2026-10-20T09:00:00+07:00"
}
```

### Sesudah kegagalan: GET audit proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-73de1385`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "total": 0,
  "items": []
}
```

Hasil: HTTP 500; data sama seperti sebelum = true; audit 0 -> 0.

### Pemulihan: permintaan yang sama diulang

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/checklist/HND-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU05-ulang
```
Isi permintaan:
```json
{
  "done": true
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-AU05-ulang`
```json
{
  "itemCode": "HND-01",
  "category": "handover",
  "done": true,
  "doneAt": "2026-12-02T20:23:44+07:00",
  "uatResult": null,
  "checklistProgress": 80,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-02T20:23:44+07:00"
}
```

### Sesudah pemulihan: GET audit proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-674fb4e1`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "total": 1,
  "items": [
    {
      "eventId": "AUD-072e7045-48b9-432a-9e84-03cb35fd4c3b",
      "sequence": 10,
      "occurredAt": "2026-12-02T20:23:44+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "checklist.updated",
      "entityType": "checklist_item",
      "entityId": "CLS-2026-0002:HND-01",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
      "before": {
        "done": false,
        "doneAt": null,
        "uatStatus": "not_submitted"
      },
      "after": {
        "done": true,
        "doneAt": "2026-12-02T20:23:44+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": null,
      "requestId": "REQ-W9-AU05-ulang",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.0"
    }
  ]
}
```

Hasil pemulihan: HTTP 200; audit 0 -> 1. Batasan: simulasi memakai hook uji, bukan kegagalan disk sungguhan.

