# INT-03: pengaruh perubahan data sumber (E-5) pada laporan D-3

- Dibuat: 2026-12-09T13:06:57+07:00 (WIB, jam komputer penguji)
- D-3: d3-pelaporan-penutupan v0.7.2 di localhost:3010; commit: aeeb8367a616ae763fb7c9ca8576d43b63510e9a
- Mode layanan (dari panel Sumber data): F-1 = MOCK, D-1 = NYATA (localhost:3000), E-5 = NYATA (127.0.0.1:8000)
- Token disamarkan; semua data fiktif

Pembanding snapshot sebelum (2026-12-09T13:05:16+07:00) dan sesudah (2026-12-09T13:06:57+07:00).

Perubahan di E-5 (produsen): {"ditambah":["01a25969-34fc-73c9-b7a5-506a30628323"],"dihapus":[],"berubah":[]}

Perubahan di laporan D-3 (konsumen): {"ditambah":["01a25969-34fc-73c9-b7a5-506a30628323"],"dihapus":[],"berubah":[]}

Sebelum: E-5 2 item, D-3 2 item. Sesudah: E-5 3 item, D-3 3 item.

Hasil INT-03: **Lulus**. Perubahan di E-5 muncul sama persis di laporan D-3 setelah dimuat ulang.

