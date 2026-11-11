import { rmSync } from "node:fs";

// Menghapus berkas database SQLite supaya data awal (seed) dimuat lagi saat server dijalankan berikutnya.
const file = process.argv[2] ?? process.env.DB_FILE ?? "data/d3.sqlite";
for (const f of [file, `${file}-wal`, `${file}-shm`]) rmSync(f, { force: true });
console.log(`Database ${file} dihapus. Jalankan npm run start:db untuk memuat data awal lagi.`);
