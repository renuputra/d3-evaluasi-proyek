import { loadFixture } from "./fixtures.js";

// Token contoh berbentuk JWT (header.payload.tanda-tangan) seperti yang diterbitkan F-1 lewat POST /auth/login.
// FIKTIF: tanda tangannya bukan tanda tangan sungguhan. D-3 tidak memverifikasi tanda tangan;
// keabsahan token dikonfirmasi lewat F-1 (GET /identity/accounts/{accountId}).
const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
export const accounts = loadFixture("accounts.json");

export function makeToken(account) {
  const header = { alg: "HS256", typ: "JWT" };
  const payload = { accountId: account.accountId, roleCode: account.roleCode, iat: 1792000000, exp: 4102444800 };
  return `${b64(header)}.${b64(payload)}.contoh-tanda-tangan-fiktif`;
}

// alias (mis. "token-contoh-pm") -> token JWT
export const TOKENS = Object.fromEntries(accounts.map((a) => [a.alias, makeToken(a)]));
export const tokenOf = (alias) => TOKENS[alias] ?? alias;
