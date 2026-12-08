# D-3: Pelaporan, penutupan, dan evaluasi proyek

Layanan D-3 untuk ERP PT Anaheim Nimbus Universal (Kelas D, Kelompok 3). Versi kontrak: **v0.7.2** (lihat `CHANGELOG.md`).
Repositori ini berisi kontrak API (`openapi.yaml`), layanan Node.js kecil yang mengikuti kontrak itu, mock untuk
layanan kelompok lain, dan skrip demo alur lokal pertama. **Semua data fiktif.**

## Isi repositori

| Lokasi | Isi |
|---|---|
| `openapi.yaml` | Kontrak OpenAPI 3.0.3: 5 operasi (API-K03-01 sampai 05) |
| `examples/` | Contoh JSON fiktif: sukses dan gagal (sama persis dengan contoh di `openapi.yaml`) |
| `src/` | Layanan D-3 (`app.js`), klien layanan lain (`sources.js`), mock F-1/D-1/E-5 (`mock-sources.js`) |
| `public/` | Tampilan web (HTML, CSS, JavaScript tanpa build) yang memanggil API D-3 |
| `fixtures/` | Data fiktif (proyek, token contoh, closure, laporan, data E-5) |
| `scripts/demo.js` | Skrip demo; menulis bukti ke `demo-output/` |
| `test/` | Tes otomatis (`npm test`) |
| `CHANGELOG.md` | Perubahan kontrak |

## Menjalankan aplikasi

Prasyarat: Node.js 22.13 atau lebih baru dan npm. Tidak perlu server database (penyimpanan SQLite opsional, lihat bagian Database).

```bash
npm ci          # pasang dependensi
npm start       # D-3 di http://localhost:3003/api/v1, mock F-1/D-1/E-5 di http://localhost:4010
```

Di terminal lain:

```bash
npm run demo    # menjalankan alur berhasil dan kasus gagal; bukti di demo-output/hasil-demo.md dan .json
npm test        # tes otomatis
```

Data bawaan disimpan di memori (untuk data tahan restart: `npm run start:db`). Untuk mengulang demo dari data awal, hentikan server (Ctrl+C) lalu `npm start` lagi.

Coba manual (contoh):

```bash
curl -H "Authorization: Bearer token-contoh-pm" \
  http://localhost:3003/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure
```

## Tampilan web

Setelah `npm start`, buka **http://localhost:3003** di browser. Tidak ada langkah build tambahan.

- Tab **Penutupan**: jalur status (siap ditutup, disetujui, diserahterimakan, ditutup), checklist closing, pencatatan UAT, dan tombol untuk menaikkan status. Penolakan dari API (misalnya checklist belum lengkap) tampil lengkap dengan kodenya.
- Tab **Laporan bulanan**: laporan per periode (2026-09, 2026-10). Bagian yang belum punya sumber (progres, tugas, milestone, resource) ditandai belum terhubung.
- Pilihan **Masuk sebagai** memakai token contoh, jadi kasus 403 (PM proyek lain atau tenaga ahli) dan 401 (tanpa token) bisa dicoba langsung. Dengan F-1 nyata, pilihan ini diganti halaman login.
- **Log permintaan API** di bagian bawah menunjukkan tiap panggilan dan kode HTTP-nya, berguna sebagai bukti demo.
- Data di memori: bila sudah sampai status ditutup dan ingin mengulang, hentikan server (Ctrl+C) lalu `npm start` lagi. Jalankan `npm run demo` sebelum mencoba tampilan, karena demo butuh data awal.

## Bukti operasi data dan validasi (pertemuan 5)

Proyek **C** (`01924b1e-7f32-7a81-9b12-45e8a1234569`, kode 202603) terdaftar di D-1 tetapi sengaja belum punya closure, jadi bisa dipakai untuk urutan buat, lihat, ubah, dan lihat ulang. Dengan server yang baru dinyalakan (`npm start`), jalankan:

```
npm run demo:data
```

Skrip ini menulis `demo-output/hasil-operasi-data.md` dan `.json` dengan nomor bukti: B-01 buat, B-02 lihat, B-03 ubah, B-04 lihat ulang, B-05 dan B-06 validasi checklist lengkap (valid dan ditolak), B-07 data setelah penolakan, B-08 dan B-09 validasi tanggal kontrak (ditolak dan tidak ada data tersimpan), E-01 sampai E-03 pemeriksaan endpoint D-1 (mock). Di tampilan web, pilih proyek C lalu klik **Buat closure**.

## Data fiktif

| Token contoh (alias) | Pengguna (akun F-1, mock) | Keterangan |
|---|---|---|
| `token-contoh-pm` | Dwi Contoh, roleCode PM | PM proyek A, B, dan C |
| `token-contoh-pm-lain` | Sari Contoh, roleCode PM | PM, tetapi bukan PM proyek A/B/C (uji 403) |
| `token-contoh-tenaga-ahli` | Budi Contoh, roleCode SPECIALIST | Bukan PM (uji 403) |
| `token-contoh-akun-nonaktif` | Rina Contoh, roleCode PM, status inactive | Akun nonaktif (uji 403) |

Token yang dikirim ke API adalah JWT fiktif (header.payload.tanda-tangan) dengan klaim `accountId` dan `roleCode`, dibuat oleh `src/demo-tokens.js`. Di tampilan web, token dipilih lewat pilihan **Masuk sebagai**. Di skrip dan tes, alias di atas diterjemahkan otomatis ke JWT-nya. Untuk uji manual lewat curl, ambil token dari `http://localhost:3003/demo/users`.

| Proyek | projectId | Kondisi awal closure |
|---|---|---|
| A | `01924b1e-7f32-7a81-9b12-45e8a1234567` | Semua item checklist belum selesai (alur berhasil) |
| B | `01924b1e-7f32-7a81-9b12-45e8a1234568` | UAT-01 dan HND-01 belum selesai (kasus gagal 409) |

Token di atas hanya contoh. Tidak ada kredensial asli di repositori ini. Jangan commit file `.env`.

## Mock dan asumsi

| Layanan | Endpoint yang ditiru | Status kontrak |
|---|---|---|
| F-1 | `GET /api/v1/identity/accounts/{accountId}` (API-F1-01) | Mengikuti OpenAPI F-1 v0.4.0 (28 Okt 2026). F-1 tidak punya endpoint validasi token: D-3 membaca `accountId` dari klaim JWT, memanggil API-F1-01 dengan token yang sama, lalu memeriksa `roleCode` = PM, `status` = active, dan `employeeId` = `pmEmployeeId` dari D-1. Kode 400 dan 403 dari F-1 adalah ASUMSI |
| D-1 | `GET /api/v1/projects/{projectId}` (API-K01-07) | Mengikuti OpenAPI D-1 v0.1 (13 Okt 2026), kecuali `employeeId` yang di mock memakai UUID v7 agar sama dengan F-1: projectId (UUID v7), canonicalCode (YYYYXX), projectName, clientId, clientName, amEmployeeId, pmEmployeeId, startDate, targetEndDate, documentsComplete, poReceived, status, createdAt, updatedAt. Error 400 INVALID_PROJECT_ID_FORMAT, 401, 404 PROJECT_NOT_FOUND |
| E-5 | `GET /api/v1/projects/{projectId}/control-data` (API-K05-09) | Mengikuti OpenAPI E-5 v0.3.0 dan sudah diuji langsung ke server E-5 (7 kasus, 30 Okt 2026). Item `riskIssues` dibaca dari `riskIssueId` dan `impactLevel`. Server E-5 nyata dapat disambungkan (lihat bagian berikutnya) |

Belum terintegrasi: progres dan tugas (E-4), milestone dan resource (E-3), tanggal kontrak selesai (D-2, sementara dari seed).
Laporan bulanan mengembalikan `progressPercent: null` serta array kosong untuk bagian itu.

## Layanan tidak siap (503)

Bila F-1, D-1, atau E-5 tidak dapat dihubungi, D-3 membalas `503 DEPENDENCY_UNAVAILABLE`. Coba manual:

```bash
# macOS/Linux
D1_BASE_URL=http://localhost:4999 npm start
```
```powershell
# Windows PowerShell
$env:D1_BASE_URL="http://localhost:4999"; npm start
```

Lalu panggil endpoint apa pun dengan `token-contoh-pm`. Kasus ini juga dicek oleh `test/dependency.test.js`.

## Menyambung ke E-5 nyata

E-5 (Laravel) dijalankan terpisah dari repositori mereka: `composer install`, `.env`, `php artisan migrate:fresh --seed`, `php artisan serve` (port 8000). Lalu pada D-3:

1. Salin `.env.example` menjadi `.env`, hapus tanda `#` pada tiga baris E-5 di bagian bawah (`E5_BASE_URL`, `E5_TOKEN`, `E5_PROJECT_MAP`). Nilainya fiktif dari seed E-5.
2. `npm run start:e5` (memakai `node --env-file=.env`, butuh Node 22.13 ke atas). F-1 dan D-1 tetap mock; hanya E-5 yang nyata.
3. Pada jendela lain: `npm run demo:e5`. Skrip memanggil E-5 langsung dan lewat laporan bulanan D-3, membandingkan ID, level, dan status, lalu menyimpan hasilnya di `demo-output/bukti-e5-nyata.md` (B-01 sampai B-04 pada laporan Pertemuan 6). Tambahkan tangkapan layar web (laporan bulanan proyek A periode 2026-10).

Dua penyesuaian sementara, keduanya temuan integrasi yang dilaporkan ke kelompok terkait:
- `E5_PROJECT_MAP`: projectId D-1 berbentuk UUID, sedangkan E-5 memakai `PRJ-2026-014`.
- `E5_TOKEN`: E-5 belum menerima JWT F-1 (token E-5 berbentuk `mock-<accountId>`), jadi D-3 memakai token layanan ini ke E-5.

Bila E-5 mengembalikan 401/403/404, D-3 membalas `503 DEPENDENCY_UNAVAILABLE` dengan sebab pada pesan.

## Mengganti mock dengan API nyata

Atur variabel lingkungan (lihat `.env.example`): `F1_BASE_URL`, `D1_BASE_URL`, `E5_BASE_URL`, dan `START_MOCK=false`.
Setelah itu jalankan ulang `npm test` dan `npm run demo` terhadap layanan nyata, lalu cocokkan field, status HTTP, dan ID.

## Kesesuaian dengan kontrak

Server memvalidasi setiap request dan respons terhadap `openapi.yaml` (`express-openapi-validator`). Respons yang
melanggar kontrak ditolak dengan 500, sehingga demo dan tes yang lulus berarti respons sesuai skema.
CI (`.github/workflows/check.yml`) menjalankan `npm test` dan lint OpenAPI pada setiap push.

## Batas saat ini

- **Nyata:** lima operasi D-3 (termasuk membuat closure), aturan transisi status closure, aturan akses PM, validasi terhadap `openapi.yaml`.
- **Mock:** F-1 dan D-1. E-5 memakai mock secara bawaan dan dapat diganti dengan server E-5 nyata (bagian 'Menyambung ke E-5 nyata').
- **Belum dibuat:** database, halaman login (token masih dipilih dari daftar contoh), integrasi E-3/E-4/D-2, evaluasi/lessons learned (kolom ada, operasinya belum), daftar item checklist final (menunggu SOP-09 dan WI-07/WI-08).

## Contoh keluaran `npm run demo`

Waktu pada `closedAt` akan berbeda pada setiap menjalankan.

```
[LULUS] B1. PM membuka laporan bulanan periode 2026-10 (GET .../monthly-reports/2026-10)
        -> HTTP 200; status=draft; risks=1; issues=1; readyTarget=2026-10-26
...
[LULUS] B8. PM memindahkan status closure ke ditutup (PATCH .../closure/status)
        -> HTTP 200; previousStatus=handed_over; status=closed; closedAt=2026-10-21T11:39:33+07:00
[LULUS] G1. Proyek B: PM meminta ready_to_close saat checklist belum lengkap (UAT-01, HND-01 belum selesai)
        -> HTTP 409; code=CHECKLIST_INCOMPLETE; detail="Item belum selesai: UAT-01, HND-01"; setelah itu status=null, progress=60
...
14 dari 14 langkah lulus. Bukti: demo-output/hasil-demo.md dan demo-output/hasil-demo.json
```

## Menyambung ke D-1 nyata

D-3 hanya memakai `GET /api/v1/projects/{projectId}` dari D-1 (nama proyek, startDate, targetEndDate, pmEmployeeId).
Isi `.env`:

```
D1_BASE_URL=http://127.0.0.1:3000
D1_PROJECT_MAP=<ID proyek D-3>=<ID proyek di D-1>,...
MOCK_F1_EMPLOYEE_MAP=<accountId akun mock>=<pmEmployeeId di D-1>,...
```

Lalu jalankan `npm run start:e5`. F-1 masih mock, jadi `MOCK_F1_EMPLOYEE_MAP` menyamakan employeeId akun PM mock dengan pmEmployeeId proyek di D-1.
Catatan temuan: proyek di D-1 nyata berstatus DRAFT, UNDER_REVIEW, atau REVISI_HANDOVER (belum REGISTERED), dan endpoint tetap membalas 200.

## Database (SQLite)

Bawaan `npm start` menyimpan data di memori (kembali ke data awal setiap server dimulai ulang). Untuk data yang tahan restart, pakai SQLite:

```
npm run start:db
```

- Data disimpan di berkas `data/d3.sqlite` (dibuat otomatis, diisi dari `fixtures/` saat pertama kali, tidak masuk Git).
- Tabel: `closures`, `checklist_items`, `monthly_reports` (lihat `src/sqlite-store.js`).
- Mengembalikan data awal: hentikan server, jalankan `npm run db:reset`, lalu `npm run start:db` lagi.
- Bisa juga lewat `.env`: `DB_FILE=data/d3.sqlite`, lalu `npm run start:e5`.
- Sebelum `npm run demo`, jalankan `npm run db:reset` agar demo mulai dari data awal.
- Perilaku API sama dengan mode memori; perubahan satu closure (status, checklist, UAT) disimpan dalam satu transaksi.
- Mengapa SQLite: satu berkas tanpa server database, tanpa paket tambahan (`node:sqlite` bawaan Node 22.13+), dan mudah diulang oleh reviewer.

## Aturan bisnis dan jejak audit (minggu 9)

Aturan yang diuji (12 kasus, `test/business-rules.test.js`): BR-01 hanya PM proyek yang aktif boleh mengubah closure; BR-02 `ready_to_close` hanya bila semua checklist selesai dan UAT approved; BR-03 status berurutan dan `closed` final; BR-04 tanggal kontrak tidak boleh sebelum `startDate`.

Jejak audit (`test/audit.test.js`, AU-01 sampai AU-06): setiap perubahan berhasil ditulis ke tabel `audit_events` bersama perubahan datanya dalam satu transaksi. Baca lewat `GET /api/v1/projects/{projectId}/audit-events` (PM proyek saja; `?action=closure.status_changed&limit=10&order=desc`). Penolakan (401/403/409) tidak masuk audit; terlihat pada log akses di terminal server (`[akses] {...}`) dengan `requestId` yang sama (kirim header `X-Request-Id` sendiri agar mudah dicari).

```bash
npm test            # 45 tes, termasuk TC-01..TC-12 dan AU-01..AU-06
npm run bukti:w9    # menjalankan skenario dan menulis bukti/minggu9/*.md (token disamarkan)
npm run start:db    # audit tetap ada setelah server dimatikan (berkas data/d3.sqlite)
```

## Bukti integrasi minggu 10

Skrip `scripts/bukti-minggu10.js` menjalankan skenario terhadap D-3 yang sedang berjalan dan mencocokkan hasilnya dengan respons langsung E-5 dan D-1. Mode (nyata atau mock) tercatat otomatis pada setiap berkas bukti.

```bash
# 1) Nyalakan E-5 (php artisan serve + MySQL), D-1 (npm start), lalu D-3: npm run start:e5
# 2) Di terminal lain, dari folder repo D-3:
npm run bukti:w10 -- --label sebelum     # snapshot data E-5 dan laporan D-3 sebelum perubahan sumber
# 3) Ubah data di E-5 (mis. tambah risiko lewat API E-5), lalu:
npm run bukti:w10 -- --label sesudah     # snapshot kedua dan pembanding perubahan
npm run bukti:w10 -- --tulis             # INT-01, INT-02, dan INT-04 (ubah checklist lalu dikembalikan, sampai audit)
```

Hasil di `bukti/minggu10/` (`W10-B00-ringkasan.json` sampai `W10-B05`). Tanpa `.env` (mode mock penuh), jalankan `npm start` lalu `node scripts/bukti-minggu10.js`.


## Menyambungkan F-1 (cek:f1)
D-3 memanggil F-1 lewat `GET {F1_BASE_URL}/api/v1/identity/accounts/{accountId}` (API-F1-01). Tanpa `F1_BASE_URL`, D-3 memakai mock F-1 bawaan.
1. Minta kelompok F-1 menjalankan layanannya (atau alamat yang bisa dijangkau, mis. IP laptop mereka di jaringan yang sama) dan akun fiktif PM beserta token.
2. Isi `.env`: `F1_BASE_URL=http://alamat-f1:port` dan, bila employeeId F-1 harus cocok dengan pmEmployeeId D-1, samakan datanya dengan kelompok D-1.
3. Cek dulu: `npm run cek:f1 -- <token-PM-dari-F-1>`. Harus tampil `HTTP 200` dan `OK`.
4. Jalankan `npm run start:e5`. Mode F-1 pada berkas bukti otomatis menjadi NYATA bila `F1_BASE_URL` bukan mock.
