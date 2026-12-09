# INT-02: penolakan dan kegagalan dependensi

- Dibuat: 2026-12-09T13:15:33+07:00 (WIB, jam komputer penguji)
- D-3: d3-pelaporan-penutupan v0.7.2 di localhost:3010; commit: aeeb8367a616ae763fb7c9ca8576d43b63510e9a
- Mode layanan (dari panel Sumber data): F-1 = MOCK, D-1 = NYATA (localhost:3000), E-5 = NYATA (127.0.0.1:8000)
- Token disamarkan; semua data fiktif

Skenario INT-02: penolakan sesuai kontrak dan kegagalan dependensi. Data D-3 tidak boleh berubah pada semua kasus ini.

### INT-02a: PM proyek lain (Sari) membuka laporan proyek A

```
GET localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/monthly-reports/2026-10
Authorization: Bearer *** (Sari Contoh (PM, active))
X-Request-Id: REQ-W10-INT02a
```

Respons **HTTP 403**, X-Request-Id: `REQ-W10-INT02a`
```json
{
  "code": "FORBIDDEN",
  "message": "Pengguna bukan PM proyek ini"
}
```

### INT-02b: tanpa token

```
GET localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/monthly-reports/2026-10
Authorization: (tidak ada)
X-Request-Id: REQ-W10-INT02b
```

Respons **HTTP 401**, X-Request-Id: `REQ-W10-INT02b`
```json
{
  "code": "UNAUTHORIZED",
  "message": "Token tidak ada atau tidak sah"
}
```

### INT-02c: proyek yang tidak dikenal D-1

```
GET localhost:3010/api/v1/projects/01924b1e-7f32-7a81-9b12-000000000000/closure
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W10-INT02c
```

Respons **HTTP 404**, X-Request-Id: `REQ-W10-INT02c`
```json
{
  "code": "PROJECT_NOT_FOUND",
  "message": "Proyek dengan projectId 01924b1e-7f32-7a81-9b12-000000000000 tidak ditemukan"
}
```

### INT-02d: E-5 tidak dapat dihubungi (alamat E-5 sengaja salah pada instans D-3 sementara; D-1 dan F-1 tetap)

```
GET localhost:60490/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/monthly-reports/2026-10
Authorization: Bearer *** (Dwi Contoh (PM, active))
X-Request-Id: REQ-W10-INT02d
```

Respons **HTTP 503**, X-Request-Id: `REQ-W10-INT02d`
```json
{
  "code": "DEPENDENCY_UNAVAILABLE",
  "message": "Layanan E-5 tidak dapat dihubungi; coba lagi nanti"
}
```

Hasil INT-02: **Lulus**: PM lain 403 (FORBIDDEN); tanpa token 401 (UNAUTHORIZED); proyek tidak dikenal 404 (PROJECT_NOT_FOUND); E-5 mati 503 (DEPENDENCY_UNAVAILABLE). Harapan: 403, 401, 404, 503.

