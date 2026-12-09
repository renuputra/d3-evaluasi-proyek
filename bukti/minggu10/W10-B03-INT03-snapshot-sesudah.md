# INT-03: snapshot sesudah perubahan sumber

- Dibuat: 2026-12-09T13:06:57+07:00 (WIB, jam komputer penguji)
- D-3: d3-pelaporan-penutupan v0.7.2 di localhost:3010; commit: aeeb8367a616ae763fb7c9ca8576d43b63510e9a
- Mode layanan (dari panel Sumber data): F-1 = MOCK, D-1 = NYATA (localhost:3000), E-5 = NYATA (127.0.0.1:8000)
- Token disamarkan; semua data fiktif

### Snapshot sesudah: D-3 membuka laporan bulanan 2026-10

```
GET localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/monthly-reports/2026-10
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W10-SNAP
```

Respons **HTTP 200**, X-Request-Id: `REQ-W10-SNAP`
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

### Snapshot sesudah: data mentah dari produsen E-5 (periode yang sama)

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
  "generatedAt": "2026-12-09T06:06:58Z",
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

Snapshot **sesudah**: E-5 = 3 item, D-3 = 3 item; cocok = true.

