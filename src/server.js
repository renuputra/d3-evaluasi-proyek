import { createApp } from "./app.js";
import { createMockSources } from "./mock-sources.js";
import { createSources, parseProjectMap } from "./sources.js";
import { createStore } from "./store.js";
import { createSqliteStore } from "./sqlite-store.js";

const port = Number(process.env.PORT ?? 3003);
const mockPort = Number(process.env.MOCK_PORT ?? 4010);
const mockBase = `http://localhost:${mockPort}`;

if ((process.env.START_MOCK ?? "true") === "true") {
  createMockSources({ employeeMap: parseProjectMap(process.env.MOCK_F1_EMPLOYEE_MAP) }).listen(mockPort, () => console.log(`Mock F-1, D-1, E-5 (fiktif) aktif di ${mockBase}`));
}

const sources = createSources({
  f1BaseUrl: process.env.F1_BASE_URL ?? mockBase,
  d1BaseUrl: process.env.D1_BASE_URL ?? mockBase,
  e5BaseUrl: process.env.E5_BASE_URL ?? mockBase,
  e5Token: process.env.E5_TOKEN || undefined,
  e5ProjectMap: parseProjectMap(process.env.E5_PROJECT_MAP),
  d1ProjectMap: parseProjectMap(process.env.D1_PROJECT_MAP),
});

const isReal = (url) => url !== mockBase;
const sourceInfo = [
  { name: "F-1", mode: isReal(process.env.F1_BASE_URL ?? mockBase) ? "nyata" : "mock" },
  { name: "D-1", mode: isReal(process.env.D1_BASE_URL ?? mockBase) ? "nyata" : "mock" },
  { name: "E-5", mode: isReal(process.env.E5_BASE_URL ?? mockBase) ? "nyata" : "mock" },
];

// Penyimpanan: SQLite bila DB_FILE diisi atau dijalankan dengan --db <berkas>; selain itu di memori.
const dbArg = process.argv.indexOf("--db");
const dbFile = (dbArg > -1 ? process.argv[dbArg + 1] : undefined) ?? process.env.DB_FILE;
const store = dbFile ? createSqliteStore(dbFile) : createStore();

createApp({ sources, sourceInfo, store, accessLog: (e) => console.log(`[akses] ${JSON.stringify(e)}`) }).listen(port, () => {
  console.log(`Layanan D-3 aktif di http://localhost:${port}/api/v1`);
  console.log(dbFile
    ? `Data disimpan di database SQLite: ${dbFile} (tetap ada setelah server dimatikan; npm run db:reset untuk mengembalikan data awal).`
    : "Data awal (seed) di memori; jalankan ulang server untuk mengembalikannya.");
});
