# INT-04: perubahan lewat D-3 sampai jejak audit

- Dibuat: 2026-12-09T13:15:33+07:00 (WIB, jam komputer penguji)
- D-3: d3-pelaporan-penutupan v0.7.2 di localhost:3010; commit: aeeb8367a616ae763fb7c9ca8576d43b63510e9a
- Mode layanan (dari panel Sumber data): F-1 = MOCK, D-1 = NYATA (localhost:3000), E-5 = NYATA (127.0.0.1:8000)
- Token disamarkan; semua data fiktif

Skenario INT-04: PM mengubah checklist (D-3 memeriksa F-1 dan D-1), lalu perubahan itu tercatat pada audit. Item FD-01 diubah ke nilai sebaliknya lalu dikembalikan, sehingga data akhir sama dengan awal.

### Keadaan awal closure proyek A

```
GET localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, X-Request-Id: `req-77627549`

### Ubah FD-01 ke nilai sebaliknya

```
PATCH localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/checklist/FD-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W10-INT04-a
```
Isi permintaan:
```json
{
  "done": true,
  "evidenceNote": "Uji integrasi minggu 10"
}
```

Respons **HTTP 200**, X-Request-Id: `REQ-W10-INT04-a`
```json
{
  "itemCode": "FD-01",
  "category": "final_deliverable",
  "done": true,
  "doneAt": "2026-12-09T13:15:34+07:00",
  "uatResult": null,
  "checklistProgress": 20,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-09T13:15:34+07:00"
}
```

### Kembalikan FD-01 ke nilai awal

```
PATCH localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure/checklist/FD-01
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W10-INT04-b
```
Isi permintaan:
```json
{
  "done": false,
  "evidenceNote": "Uji integrasi minggu 10: dikembalikan"
}
```

Respons **HTTP 200**, X-Request-Id: `REQ-W10-INT04-b`
```json
{
  "itemCode": "FD-01",
  "category": "final_deliverable",
  "done": false,
  "doneAt": null,
  "uatResult": null,
  "checklistProgress": 0,
  "updatedBy": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
  "updatedAt": "2026-12-09T13:15:34+07:00"
}
```

### Jejak audit proyek A (dua perubahan terakhir)

```
GET localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/audit-events?order=desc&limit=2
Authorization: Bearer *** (Dwi Contoh (PM, active))
```

Respons **HTTP 200**, X-Request-Id: `req-a3896c1d`
```json
{
  "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
  "total": 2,
  "items": [
    {
      "eventId": "AUD-7d45c2a0-5787-4a10-bf7d-2a26be0a0d8d",
      "sequence": 2,
      "occurredAt": "2026-12-09T13:15:34+07:00",
      "actorId": "01929b4a-83a1-7d55-8b12-9f7c2e4a6b10",
      "actorRole": "PM",
      "action": "checklist.updated",
      "entityType": "checklist_item",
      "entityId": "CLS-2026-0001:FD-01",
      "projectId": "01924b1e-7f32-7a81-9b12-45e8a1234567",
      "before": {
        "done": true,
        "doneAt": "2026-12-09T13:15:34+07:00",
        "uatStatus": "not_submitted"
      },
      "after": {
        "done": false,
        "doneAt": null,
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": "Uji integrasi minggu 10: dikembalikan",
      "requestId": "REQ-W10-INT04-b",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.2"
    },
    {
      "eventId": "AUD-5ba0e7e5-3712-493e-8798-d22a64885d3e",
      "sequence": 1,
      "occurredAt": "2026-12-09T13:15:34+07:00",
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
        "doneAt": "2026-12-09T13:15:34+07:00",
        "uatStatus": "not_submitted"
      },
      "outcome": "success",
      "reason": "Uji integrasi minggu 10",
      "requestId": "REQ-W10-INT04-a",
      "service": "d3-pelaporan-penutupan",
      "serviceVersion": "0.7.2"
    }
  ]
}
```

Hasil INT-04: **Lulus** (ubah 200, kembalikan 200); requestId pada audit: REQ-W10-INT04-b, REQ-W10-INT04-a; aktor audit: 01929b4a-83a1-7d55-8b12-9f7c2e4a6b10.

