# D-3: Pelaporan, penutupan, dan evaluasi proyek

Layanan D-3 untuk ERP PT Anaheim Nimbus Universal (Kelas D, Kelompok 3). Versi aplikasi: **v0.6.0**.
Repositori ini berisi kontrak API (`openapi.yaml`), layanan Node.js kecil yang mengikuti kontrak itu, mock untuk
layanan kelompok lain, dan skrip demo alur lokal pertama. **Semua data fiktif.**

## Isi repositori

| Lokasi | Isi |
|---|---|
| `openapi.yaml` | Kontrak OpenAPI 3.0.3: 5 operasi (API-K03-01 sampai 05) |
| `examples/` | Contoh JSON fiktif: sukses dan gagal (sama persis dengan contoh di `openapi.yaml`) |
| `src/` | Layanan D-3 (`app.js`, `server.js`), klien layanan lain (`sources.js`), mock F-1/D-1/E-5 (`mock-sources.js`), penyimpanan memori (`store.js`) dan SQLite (`sqlite-store.js`) |
| `public/` | Tampilan web (HTML, CSS, JavaScript tanpa build) yang memanggil API D-3 |
| `fixtures/` | Data fiktif (proyek, token contoh, closure, laporan, data E-5) |
| `scripts/` | Skrip demo (`demo.js`, `demo-data.js`, `e5-live.js`) yang menulis bukti ke `demo-output/`, dan `db-reset.js` |
| `.env.example` | Contoh konfigurasi (salin jadi `.env`); `.env` tidak masuk Git |
| `test/` | Tes otomatis (`npm test`) |
| `CHANGELOG.md` | Perubahan kontrak |

## Menjalankan aplikasi

**Prasyarat:** Node.js 22.13 atau lebih baru dan npm (cek dengan `node -v`). Tidak perlu server database.

**1. Pasang dependensi (sekali saja)**

```bash
npm ci
```

**2. Pilih cara menjalankan**

| Perintah | Data | Layanan lain | Membaca `.env` | Port web |
|---|---|---|---|---|
| `npm start` | Memori (kembali ke data awal tiap restart) | Semua mock | Tidak | http://localhost:3003 |
| `npm run start:db` | SQLite `data/d3.sqlite` (tahan restart) | Semua mock | Tidak | http://localhost:3003 |
| `npm run start:e5` | Sesuai `.env` (`DB_FILE` opsional) | Sesuai `.env` (E-5, D-1 nyata) | Ya | http://localhost:3010 |

Cara paling sederhana untuk mencoba: `npm start`, lalu buka **http://localhost:3003**. Server terus berjalan di terminal itu; hentikan dengan `Ctrl + C`.

**3. Buka web dan masuk**

Buka alamat web di browser, lalu pilih akun lewat **Ganti akun** di kiri bawah, atau klik tombol "Masuk sebagai" di dasbor. Akun contoh: Dwi Contoh (PM proyek A), Sari Contoh (PM lain), Budi Contoh (tenaga ahli), Rina Contoh (PM nonaktif).

**4. Menjalankan dengan layanan nyata (E-5 dan D-1)**

```bash
cp .env.example .env     # Windows PowerShell: copy .env.example .env
```

Isi `.env` (lihat bagian "Menyambung ke E-5 nyata" dan "Menyambung ke D-1 nyata" di bawah), jalankan E-5 dan D-1 lebih dulu, lalu `npm run start:e5`. Panel **Sumber data** di kiri bawah web menunjukkan mock atau nyata untuk F-1, D-1, dan E-5.

**5. Demo dan tes (terminal lain, saat server `npm start` berjalan)**

```bash
npm run demo        # alur berhasil dan kasus ditolak; bukti di demo-output/hasil-demo.md dan .json
npm run demo:data   # operasi data (buat, lihat, ubah, lihat ulang)
npm test            # tes otomatis (25 tes)
```

Demo butuh data awal. Setelah demo sampai status closed, hentikan server dan jalankan lagi (mode SQLite: `npm run db:reset` dulu).

**Masalah umum**

- `EADDRINUSE` (port dipakai): ada server D-3 lama yang masih jalan. Tutup terminalnya (`Ctrl + C`), atau pakai port lain: `PORT=3010 MOCK_PORT=4020 npm start` (PowerShell: `$env:PORT=3010; $env:MOCK_PORT=4020; npm start`).
- Tampilan web tidak berubah setelah update: refresh keras `Ctrl + F5`.
- Port berbeda dari kemarin: hanya `npm run start:e5` yang membaca `.env`, termasuk `PORT`.
- Pesan 503 `DEPENDENCY_UNAVAILABLE`: layanan E-5, D-1, atau F-1 yang dituju tidak menyala; lihat bagian "Layanan tidak siap (503)".

Coba manual (contoh):

```bash
curl -H "Authorization: Bearer token-contoh-pm" \
  http://localhost:3003/api/v1/projects/01924b1e-7f32-7a81-9b12-45e8a1234567/closure
```

## Tampilan web

Setelah server berjalan, buka alamat webnya (bawaan **http://localhost:3003**). Tidak ada langkah build tambahan.

- **Menu kiri:** Dasbor proyek, Penutupan proyek, Laporan bulanan, panel **Sumber data** (mock atau nyata untuk F-1, D-1, E-5), dan akun di kiri bawah dengan **Ganti akun** dan tombol keluar.
- **Dasbor proyek:** empat kartu ringkasan (belum dibuat, checklist berjalan, proses penutupan, ditutup) dan daftar proyek dengan pencarian dan filter status. Tombol **Buka** masuk ke detail proyek.
- **Penutupan:** jalur status (ready_to_close, approved, handed_over, closed), checklist closing, pencatatan UAT, dan tombol menaikkan status. Penolakan dari API (misalnya checklist belum lengkap) tampil lengkap dengan kodenya.
- **Laporan bulanan:** laporan per periode (2026-09, 2026-10, 2026-11); risiko dan isu dari E-5. Progres, tugas, milestone, dan resource ditandai belum terhubung.
- **Masuk sebagai:** akun contoh memakai token fiktif, jadi kasus 403 (PM proyek lain, tenaga ahli, akun nonaktif) dan 401 (belum masuk) bisa dicoba langsung.
- **Log permintaan API** di bagian bawah menunjukkan tiap panggilan dan kode HTTP-nya, berguna sebagai bukti demo.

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

Token yang dikirim ke API adalah JWT fiktif (header.payload.tanda-tangan) dengan klaim `accountId` dan `roleCode`, dibuat oleh `src/demo-tokens.js`. Di tampilan web, token dipilih lewat **Ganti akun** atau tombol Masuk sebagai. Di skrip dan tes, alias di atas diterjemahkan otomatis ke JWT-nya. Untuk uji manual lewat curl, ambil token dari `http://localhost:3003/demo/users`.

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
