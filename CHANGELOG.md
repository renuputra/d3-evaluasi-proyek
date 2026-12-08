# Change log kontrak API D-3

## 0.7.2 (perbaikan tampilan dan cek F-1)
- Kontrak API tetap 0.7.0 (tidak ada perubahan endpoint).
- **Perbaikan tampilan**: tombol "Deliverable akhir" pada checklist memanjang ke bawah karena kelas CSS `.side` (sidebar) terpakai juga untuk kolom aksi item checklist. Kolom aksi sekarang memakai kelas `.item-actions`.
- Panel "Sumber data" (label mock/nyata) dihapus dari tampilan web. Endpoint `GET /demo/sources` tetap ada karena dipakai skrip bukti.
- Skrip baru `npm run cek:f1` untuk memeriksa apakah F-1 (alamat `F1_BASE_URL`) membalas sesuai API-F1-01.

## 0.7.1 (minggu 10: bukti integrasi domain)
- Tidak ada perubahan kontrak API. Skrip baru `scripts/bukti-minggu10.js` (`npm run bukti:w10`): menjalankan skenario INT-01 (alur D-1 dan E-5 sampai laporan), INT-02 (ditolak dan gagal), INT-03 (perubahan data sumber, dua snapshot), dan INT-04 (ubah checklist sampai audit, opsional `--tulis`) terhadap D-3 yang sedang berjalan, lalu mencocokkan hasilnya dengan respons langsung produsen. Label mode (nyata atau mock) diambil dari endpoint /demo/sources.
- README: keterangan versi diperbarui dan bagian "Bukti integrasi minggu 10".

## 0.7.0 (minggu 9: aturan bisnis dan jejak audit)
- **Operasi baru API-K03-06 `listAuditEvents`**: `GET /projects/{projectId}/audit-events` (hanya PM proyek; filter `action`, `limit`, `order`). Hanya baca; PATCH/PUT/POST/DELETE dibalas 405.
- **Jejak audit** untuk `closure.created`, `checklist.updated`, `closure.status_changed` (hanya perubahan yang berhasil): eventId, waktu server (+07:00), actorId dan peran dari F-1, aksi, objek, nilai sebelum/sesudah, hasil, alasan (`note`/`evidenceNote`), requestId, nama dan versi layanan. Data dan audit ditulis dalam satu transaksi (rollback bila audit gagal). Tabel SQLite `audit_events` append-only (trigger menolak UPDATE dan DELETE).
- **requestId**: header `X-Request-Id` diterima (bila wajar) atau dibuat, dikembalikan pada respons, dicatat di log akses (`[akses] {...}`) dan di setiap peristiwa audit.
- **Perbaikan (BUG-W9-01)**: permintaan checklist yang diulang dengan isi sama tidak lagi mengubah `doneAt`/`updatedAt` (v0.6.0 menimpanya dengan waktu pengulangan). Sekarang dibalas 200 tanpa perubahan data dan tanpa audit baru, sama seperti pengulangan status.
- Penyimpanan memori kini mengembalikan salinan dan baru berubah saat `commit` berhasil.
- Tes baru: `test/business-rules.test.js` (TC-01 sampai TC-12, empat aturan) dan `test/audit.test.js` (AU-01 sampai AU-06). Total 45 tes. Skrip `npm run bukti:w9` membuat paket bukti di `bukti/minggu9/`.
- Kompatibilitas: operasi 01 sampai 05 tidak berubah bentuk; menambah header respons `X-Request-Id`.

## 0.6.0
- Database SQLite opsional (npm run start:db, DB_FILE): closure, checklist, dan laporan bulanan tahan restart; npm run db:reset mengembalikan data awal. Mode memori tetap bawaan.
- Node minimal 22.13 (node:sqlite). Tes baru test/sqlite.test.js (25 tes).

## 0.5.3
- Bisa tersambung ke D-1 nyata: D1_PROJECT_MAP (ID proyek D-3 -> ID D-1) dan MOCK_F1_EMPLOYEE_MAP (menyamakan employeeId akun mock F-1 dengan pmEmployeeId D-1). Tes baru test/d1.test.js.

## 0.5.2
- Dasbor saat belum masuk menampilkan tombol "Masuk sebagai…" agar jelas cara login ulang setelah keluar.

## 0.5.1
- Tampilan web dirombak: menu di kiri, kartu ringkasan, tabel Dasbor proyek (cari + filter status), akun di kiri bawah dengan Ganti akun/keluar, panel Sumber data (mock/nyata), breadcrumb.
- Endpoint demo baru /demo/sources; /demo/users menambah name, roleCode, position.

## v0.5.0 - 2026-11-07
- **Adapter E-5 mengikuti OpenAPI E-5 v0.3.0**: item risiko dan isu dibaca dari `riskIssueId` dan `impactLevel` (sebelumnya `id` dan `level`). Operasi API-K03-01 sampai 05 tetap sama.
- **Perubahan kontrak kecil:** `RiskIssueItem.level` pada laporan bulanan kini boleh `null` dan nilainya `LOW`, `MEDIUM`, `HIGH` (E-5 boleh belum menilai dampak). Konsumen yang menganggap `level` selalu terisi perlu menyesuaikan.
- **Kesalahan dari E-5** tetap dibalas `503 DEPENDENCY_UNAVAILABLE`, sekarang dengan sebab pada `message` (mis. E-5 menolak permintaan HTTP 403, atau E-5 membalas dengan kesalahan HTTP 500).
- **Menyambung ke E-5 nyata:** `E5_TOKEN` (token layanan) dan `E5_PROJECT_MAP` (pemetaan projectId) sebagai penyesuaian sementara, karena E-5 belum menerima JWT F-1 dan memakai projectId `PRJ-2026-014`, bukan UUID D-1. Skrip `npm run demo:e5` merekam buktinya.
- Mock E-5 kini berbentuk respons E-5 v0.3.0 dan menolak permintaan tanpa Bearer (401).

## v0.4.0 - 2026-10-29
- **Penamaan satu bahasa (Inggris)**, mengikuti aturan dosen yang dikutip F-1: nilai enum diganti. `ClosureStatus`: `ready_to_close`, `approved`, `handed_over`, `closed` (sebelumnya `siap_ditutup`, `disetujui`, `diserahterimakan`, `ditutup`). `UatStatus`: `not_submitted`, `approved`, `revision`. `uatResult`: `approved`, `revision`. `ReportStatus`: `draft`, `approved`, `revision`. Kategori checklist `dokumentasi` menjadi `documentation`. Nilai enum milik kelompok lain (E-5, D-1, dan status milestone E-3) diteruskan apa adanya.
- **`userId` menjadi `accountId`** (mengikuti F-1): `resources[].accountId`, dan nilai `approvedBy`, `updatedBy`, `changedBy` kini berisi accountId.
- Autentikasi: token adalah JWT dari F-1. D-3 memeriksanya lewat GET /identity/accounts/{accountId} (API-F1-01), lalu mencocokkan `roleCode` (PM), `status` (active), dan `employeeId` dengan `pmEmployeeId` dari D-1. Akun nonaktif dibalas 403.
- Operasi API-K03-01 sampai 05 tidak berubah (path dan struktur sama); perubahan hanya pada nilai enum dan nama field di atas, sehingga tidak kompatibel dengan v0.3.0.
- Mock F-1 mengikuti OpenAPI F-1 v0.4.0. `employeeId` di mock D-1 memakai UUID v7 agar sama dengan F-1; dokumen D-1 (13 Okt) masih menulis gaya SDM-xxxx.

## v0.3.0 - 2026-10-28
- Menambah API-K03-05 `createClosure` (POST /projects/{projectId}/closure): PM membuat closure dan checklist awal. Respons 201 (skema `Closure`), 400 (contractEndDate sebelum startDate proyek), 401, 403, 404, 409 `CLOSURE_ALREADY_EXISTS`, 503.
- Perubahan hanya menambah; API-K03-01 sampai 04 tidak berubah. Versi yang dilaporkan untuk UTS tetap v0.2.0 pada commit e59dff9.
- Menambah proyek contoh C (tanpa closure pada seed) dan skrip `npm run demo:data`.

## Tanpa perubahan kontrak - 2026-10-27
- Menambah tampilan web (`public/`) yang memanggil empat operasi yang sudah ada. `openapi.yaml` tetap v0.2.0.
- Mock D-1 disesuaikan dengan dokumen OpenAPI D-1 v0.1 (13 Okt 2026): bentuk data proyek lengkap, canonicalCode format YYYYXX, employeeId gaya SDM-xxxx, 400 INVALID_PROJECT_ID_FORMAT, 401, dan 404 dengan details berupa objek. D-3 kini meneruskan token ke D-1.

## v0.2.0 - 2026-10-21
- Contoh `projectId` memakai UUID v7 mengikuti D-1 (menurut dokumen OpenAPI E-3; D-1 v0.1 diterima 2026-10-19).
- Semua operasi menambah respons `503 DEPENDENCY_UNAVAILABLE` (F-1, D-1, atau E-5 tidak dapat dihubungi), gaya yang sama dengan E-3.
- Contoh `risks` dan `issues` mengikuti gaya E-5: ID UUID, status `OPEN` / `IN_PROGRESS` / `CLOSED`. Nilai E-5 diteruskan apa adanya.
- Perbaikan: `uatResult` pada respons API-K03-03 kini boleh `null` (untuk item selain UAT).
- Belum berubah (menunggu jawaban kelompok lain): kode error bersama, format employeeId (F-1 UUID v7, D-1 SDM-xxxx), sumber milestone dan resource (E-3), isi item `riskIssues[]` (E-5).

## v0.1.0 - 2026-10-20
- Versi awal: API-K03-01 sampai API-K03-04 (laporan bulanan, status closure, checklist closing, alur status closure).
