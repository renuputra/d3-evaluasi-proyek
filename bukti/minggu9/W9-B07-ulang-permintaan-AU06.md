# Permintaan diulang tidak menggandakan perubahan maupun audit (AU-06)

- Dibuat: 2026-12-02T20:23:42+07:00 (WIB, jam server)
- Aplikasi: d3-pelaporan-penutupan v0.7.0; commit: 8f61ccc5a0ba641b4c1b628ddd2b90c0dc00669d
- Mode: F-1, D-1, E-5 = MOCK (fiktif); penyimpanan SQLite sementara
- Token disamarkan; semua data fiktif

Kasus: AU-06 pada proyek B (HND-01 sudah selesai dari pemulihan AU-05). Permintaan yang sama dikirim ulang; jam server berjalan antara dua permintaan.

### Ulang 1: centang HND-01 lagi (isi sama)

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/checklist/HND-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU06-a
```
Isi permintaan:
```json
{
  "done": true
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-AU06-a`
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

### Ulang 2: centang HND-01 lagi, 1 detik kemudian

```
PATCH /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/closure/checklist/HND-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W9-AU06-b
```
Isi permintaan:
```json
{
  "done": true
}
```

Respons **HTTP 200**, header X-Request-Id: `REQ-W9-AU06-b`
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

### Audit sesudah dua pengulangan

```
GET /api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234568/audit-events
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, header X-Request-Id: `req-6745ce06`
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

Hasil: doneAt sama = true (2026-12-02T20:23:44+07:00); jumlah audit = 1 (tidak bertambah).

