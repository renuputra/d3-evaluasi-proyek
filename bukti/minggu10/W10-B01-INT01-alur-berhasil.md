# INT-01: alur proyek ke laporan, berhasil

- Dibuat: 2026-12-09T13:15:33+07:00 (WIB, jam komputer penguji)
- D-3: d3-pelaporan-penutupan v0.7.2 di localhost:3010; commit: aeeb8367a616ae763fb7c9ca8576d43b63510e9a
- Mode layanan (dari panel Sumber data): F-1 = MOCK, D-1 = NYATA (localhost:3000), E-5 = NYATA (127.0.0.1:8000)
- Token disamarkan; semua data fiktif

Skenario INT-01 (alur berhasil, proyek A, periode 2026-10). Aktor: Dwi Contoh (PM, active). Alur: D-1 (proyek dan PM) lalu E-5 (risiko dan isu) lalu laporan bulanan D-3.

### Mode layanan yang dipakai: panel Sumber data D-3

```
GET localhost:3010/demo/sources
Authorization: (tidak ada)
```

Respons **HTTP 200**, X-Request-Id: `req-92113b21`
```json
[
  {
    "name": "F-1",
    "mode": "mock"
  },
  {
    "name": "D-1",
    "mode": "nyata"
  },
  {
    "name": "E-5",
    "mode": "nyata"
  }
]
```

### Produsen D-1: data proyek (rujukan langsung)

```
GET localhost:3000/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567
Authorization: Bearer *** (token layanan, disamarkan)
```

Respons **HTTP 200**
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "canonicalCode": "202601",
  "projectName": "Implementasi Sistem ERP Cloud Phase 1",
  "clientId": "PTFIKRI",
  "clientName": "PT Fikri Solusi Mandiri",
  "amEmployeeId": "01929b4a-6e2a-7b3f-8c71-0ab4e3d9f2a1",
  "amName": "Fikri Lazuardi Fadilla",
  "pmEmployeeId": "01929b4a-5f10-7a22-9d44-3c8f1b2e7a01",
  "pmName": "Haekal Khadafy",
  "startDate": "2026-03-01",
  "targetEndDate": "2026-08-31",
  "documentsComplete": true,
  "poReceived": true,
  "status": "REGISTERED",
  "active": true,
  "createdAt": "2026-02-15T08:30:00.000+07:00",
  "updatedAt": "2026-02-18T10:00:00.000+07:00"
}
```

### D-3 memeriksa akses PM (guard memanggil F-1 dan D-1), lalu membaca closure

```
GET localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W10-INT01-closure
```

Respons **HTTP 200**, X-Request-Id: `REQ-W10-INT01-closure`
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

### INT-01: D-3 membuka laporan bulanan 2026-10

```
GET localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/monthly-reports/2026-10
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W10-INT01
```

Respons **HTTP 200**, X-Request-Id: `REQ-W10-INT01`
```json
{
  "reportId": "RPT-2026-014-2026-10",
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "period": "2026-10",
  "periodStart": "2026-10-01",
  "periodEnd": "2026-10-31",
  "readyTarget": "2026-10-26",
  "status": "draft",
  "progressPercent": null,
  "achievements": [
    "Modul laporan bulanan selesai diuji",
    "Checklist closing versi awal disusun"
  ],
  "tasksCompleted": [],
  "tasksOngoing": [],
  "milestones": [],
  "risks": [
    {
      "id": "55555555-5555-4555-8555-000000000001",
      "title": "Klien terlambat memberi data uji",
      "level": "MEDIUM",
      "status": "OPEN"
    },
    {
      "id": "01a25969-34fc-73c9-b7a5-506a30628323",
      "title": "Risiko uji minggu 10 (fiktif)",
      "level": "MEDIUM",
      "status": "OPEN"
    }
  ],
  "issues": [
    {
      "id": "55555555-5555-4555-8555-000000000002",
      "title": "Server uji tidak dapat diakses",
      "level": "HIGH",
      "status": "IN_PROGRESS"
    }
  ],
  "resources": [],
  "nextPlan": "Menyelesaikan checklist closing dan menyiapkan UAT.",
  "supportingEvidence": [],
  "approvedAt": null,
  "approvedBy": null
}
```

### INT-01: data mentah dari produsen E-5 (periode yang sama)

```
GET 127.0.0.1:8000/api/v1/projects/PRJ-2026-014/control-data?periodStart=2026-10-01&periodEnd=2026-10-31
Authorization: Bearer *** (token layanan, disamarkan)
```

Respons **HTTP 200**
```json
{
  "projectId": "PRJ-2026-014",
  "periodStart": "2026-10-01",
  "periodEnd": "2026-10-31",
  "generatedAt": "2026-12-09T06:15:34Z",
  "riskIssues": [
    {
      "riskIssueId": "55555555-5555-4555-8555-000000000001",
      "type": "RISK",
      "title": "Klien terlambat memberi data uji",
      "description": "Data uji dari klien belum diterima, pengujian modul laporan bisa mundur.",
      "impactLevel": "MEDIUM",
      "status": "OPEN",
      "picAccountId": "acc-pm-0007",
      "createdAt": "2026-10-23T02:00:00Z",
      "closedAt": null,
      "resolutionNote": null
    },
    {
      "riskIssueId": "55555555-5555-4555-8555-000000000002",
      "type": "ISSUE",
      "title": "Server uji tidak dapat diakses",
      "description": "Developer tidak bisa menjalankan testing sejak Senin.",
      "impactLevel": "HIGH",
      "status": "IN_PROGRESS",
      "picAccountId": "acc-tl-0042",
      "createdAt": "2026-10-27T02:00:00Z",
      "closedAt": null,
      "resolutionNote": null
    },
    {
      "riskIssueId": "01a25969-34fc-73c9-b7a5-506a30628323",
      "type": "RISK",
      "title": "Risiko uji minggu 10 (fiktif)",
      "description": "Ditambahkan untuk bukti INT-03",
      "impactLevel": "MEDIUM",
      "status": "OPEN",
      "picAccountId": "acc-pm-0007",
      "createdAt": "2026-12-09T06:06:36Z",
      "closedAt": null,
      "resolutionNote": null
    }
  ],
  "changeLog": [
    {
      "changeRequestId": "66666666-6666-4666-8666-000000000001",
      "changeDescription": "Penyesuaian label tombol login",
      "source": "USER",
      "changeType": "TASK",
      "isFormalCr": false,
      "impact": null,
      "status": "RECORDED",
      "decisionNote": null,
      "createdAt": "2026-10-30T08:56:49Z",
      "decidedAt": null,
      "baselineItemId": null,
      "affectedTaskIds": []
    }
  ]
}
```

Pencocokan D-3 dan E-5: jumlah item E-5 = 3, D-3 (risks + issues) = 3; hanya di E-5: 0; hanya di D-3: 0. Id, judul, level (impactLevel), dan status COCOK semua.

Daftar dari E-5 (setelah pemetaan field):
```json
[
  {
    "type": "RISK",
    "id": "55555555-5555-4555-8555-000000000001",
    "title": "Klien terlambat memberi data uji",
    "level": "MEDIUM",
    "status": "OPEN"
  },
  {
    "type": "ISSUE",
    "id": "55555555-5555-4555-8555-000000000002",
    "title": "Server uji tidak dapat diakses",
    "level": "HIGH",
    "status": "IN_PROGRESS"
  },
  {
    "type": "RISK",
    "id": "01a25969-34fc-73c9-b7a5-506a30628323",
    "title": "Risiko uji minggu 10 (fiktif)",
    "level": "MEDIUM",
    "status": "OPEN"
  }
]
```


Hasil INT-01: **Lulus** (D-1 200; closure D-3 200; laporan D-3 200; E-5 200). Titik terakhir: laporan 2026-10 proyek A. Bagian kosong karena E-4 dan E-3 belum terhubung: progressPercent = null, tasksCompleted = 0, milestones = 0.

