# Temuan terbuka: checklist dapat dibatalkan setelah ready_to_close (BUG-W9-02)

- Dibuat: 2026-12-02T20:23:42+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: 8f61ccc5a0ba641b4c1b628ddd2b90c0dc00669d
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Temuan terbuka BUG-W9-02 (belum diperbaiki; menunggu keputusan aturan). Proyek B dilengkapi lalu dinaikkan ke ready_to_close, kemudian satu item dibatalkan.

### Persiapan: UAT disetujui

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/checklist/UAT-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
```
Isi permintaan:
```json
{
  "done": true,
  "uatResult": "approved"
}
```

Respons **HTTP 200**, header X-Request-Id: `req-d6528a5a`
```json
{
  "itemCode": "UAT-01",
  "category": "uat_approval",
  "done": true,
  "doneAt": "2026-12-02T20:23:45+07:00",
  "uatResult": "approved",
  "checklistProgress": 100,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-02T20:23:45+07:00"
}
```

### Persiapan: ready_to_close

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/status
Authorization: Bearer *** (Dwi Contoh (PM, active))
```
Isi permintaan:
```json
{
  "targetStatus": "ready_to_close"
}
```

Respons **HTTP 200**, header X-Request-Id: `req-2e55c89e`
```json
{
  "closureId": "CLS-2026-0002",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "previousStatus": null,
  "status": "ready_to_close",
  "changedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "changedAt": "2026-12-02T20:23:45+07:00",
  "closedAt": null
}
```

### Pembatalan item FD-01 setelah ready_to_close (seharusnya ditolak atau menurunkan status)

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/checklist/FD-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-BUG02
```
Isi permintaan:
```json
{
  "done": false
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-BUG02`
```json
{
  "itemCode": "FD-01",
  "category": "final_deliverable",
  "done": false,
  "doneAt": null,
  "uatResult": null,
  "checklistProgress": 80,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-02T20:23:45+07:00"
}
```

### Keadaan akhir proyek B

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-7342cc2d`
```json
{
  "closureId": "CLS-2026-0002",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234568",
  "status": "ready_to_close",
  "contractEndDate": "2026-12-20",
  "checklistTargetDate": "2026-12-13",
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
      "done": true,
      "doneAt": "2026-12-02T20:23:45+07:00"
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
      "done": true,
      "doneAt": "2026-12-02T20:23:44+07:00"
    },
    {
      "itemCode": "CLS-01",
      "category": "closure",
      "label": "Closure report disusun",
      "done": true,
      "doneAt": null
    }
  ],
  "checklistProgress": 80,
  "uatStatus": "approved",
  "handoverDate": null,
  "closedAt": null,
  "lessonsLearned": null,
  "updatedAt": "2026-12-02T20:23:45+07:00"
}
```

Hasil: HTTP 200; status = ready_to_close tetapi checklistProgress = 80 (aturan BR-02 mensyaratkan 100 untuk ready_to_close).

