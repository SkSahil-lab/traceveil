// Writes local-only demo data. Usage: SEED_PASSWORD=... node scripts/seed.mjs
import { hashPassword } from "better-auth/crypto";
import { writeFileSync } from "node:fs";

const password = process.env.SEED_PASSWORD ?? "";
if (password.length < 12) throw new Error("Set SEED_PASSWORD (12+ characters)");

const now = Date.now();
const sql = [];
for (const [org, name] of [["alpha", "Company Alpha"], ["beta", "Company Beta"]]) {
  sql.push(`INSERT OR IGNORE INTO organization (id,name,slug,created_at) VALUES ('${org}','${name}','${org}',${now});`);
  for (const role of ["admin", "member"]) {
    const id = `${org}-${role}`;
    const hash = await hashPassword(password);
    sql.push(
      `INSERT OR IGNORE INTO user (id,name,email,email_verified,created_at,updated_at) VALUES ('${id}','${id}','${id}@traceveil.test',1,${now},${now});`,
      `INSERT OR IGNORE INTO account (id,account_id,provider_id,user_id,password,created_at,updated_at) VALUES ('${id}','${id}','credential','${id}','${hash}',${now},${now});`,
      `INSERT OR IGNORE INTO member (id,organization_id,user_id,role,created_at) VALUES ('${id}','${org}','${id}','${role}',${now});`,
    );
  }
}
writeFileSync(new URL("../.seed.sql", import.meta.url), sql.join("\n"));
