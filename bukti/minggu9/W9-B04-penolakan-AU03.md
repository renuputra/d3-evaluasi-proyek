# Penolakan tidak mengubah data dan tidak membuat audit sukses (AU-03)

- Dibuat: 2026-12-02T20:23:42+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: 8f61ccc5a0ba641b4c1b628ddd2b90c0dc00669d
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Kasus: TC-02 dan TC-05 (pola yang sama) serta AU-03 pada proyek B (checklist 3 dari 5). Pemeriksaan: data dan audit sama sebelum dan sesudah penolakan.

### Sebelum: GET closure proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-208a7907`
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

Respons **HTTP 200**, header X-Request-Id: `req-a6e0d178`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "total": 0,
  "items": []
}
```

### Penolakan 1: PM lain (Sari) mencentang item proyek B

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/checklist/HND-01
Authorization: Bearer *** (Sari Contoh (PM, active))
X-Request-Id: REQ-W9-AU03-403
```
Isi permintaan:
```json
{
  "done": true
}
```

Respons **HTTP 403**, header X-Request-Id: `REQ-W9-AU03-403`
```json
{
  "code": "FORBIDDEN",
  "message": "Pengguna bukan PM proyek ini"
}
```

### Penolakan 2: Dwi meminta ready_to_close padahal checklist belum lengkap

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/status
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU03-409
```
Isi permintaan:
```json
{
  "targetStatus": "ready_to_close"
}
```

Respons **HTTP 409**, header X-Request-Id: `REQ-W9-AU03-409`
```json
{
  "code": "CHECKLIST_INCOMPLETE",
  "message": "Checklist closing belum lengkap: 2 item belum selesai",
  "details": [
    {
      "field": "checklist",
      "reason": "Item belum selesai: UAT-01, HND-01"
    }
  ]
}
```

### Penolakan 3: tanpa token

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/status
Authorization: (tidak ada)
X-Request-Id: REQ-W9-AU03-401
```
Isi permintaan:
```json
{
  "targetStatus": "ready_to_close"
}
```

Respons **HTTP 401**, header X-Request-Id: `REQ-W9-AU03-401`
```json
{
  "code": "UNAUTHORIZED",
  "message": "Token tidak ada atau tidak sah"
}
```

### Sesudah: GET closure proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-154fac45`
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

### Sesudah: GET audit proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-a8648b1b`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "total": 0,
  "items": []
}
```

Hasil: data closure sama = true; jumlah audit sebelum/sesudah = 0/0 (tidak ada audit sukses palsu).

Log akses (penolakan tercatat di sini, bukan di audit):
```json
[
  {
    "time": "2026-12-02T20:23:43+07:00",
    "requestId": "REQ-W9-AU03-403",
    "method": "PATCH",
    "path": "/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/checklist/HND-01",
    "status": 403,
    "actorId": null,
    "errorCode": "FORBIDDEN"
  },
  {
    "time": "2026-12-02T20:23:43+07:00",
    "requestId": "REQ-W9-AU03-409",
    "method": "PATCH",
    "path": "/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/status",
    "status": 409,
    "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
    "errorCode": "CHECKLIST_INCOMPLETE"
  },
  {
    "time": "2026-12-02T20:23:43+07:00",
    "requestId": "REQ-W9-AU03-401",
    "method": "PATCH",
    "path": "/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/status",
    "status": 401,
    "actorId": null,
    "errorCode": "UNAUTHORIZED"
  }
]
```


