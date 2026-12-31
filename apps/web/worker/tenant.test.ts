import { hashPassword } from "better-auth/crypto";
import { applyD1Migrations, env, SELF } from "cloudflare:test";
import { beforeAll, describe, expect, it } from "vitest";

const t = env as typeof env & {
  DB: D1Database;
  TEST_MIGRATIONS: Parameters<typeof applyD1Migrations>[1];
};
const base = "http://localhost:5173";
const password = "Traceveil-Local-Password!2026";
const cookies: Record<string, string> = {};

const get = (path: string, who?: string) =>
  SELF.fetch(base + path, { headers: who ? { cookie: cookies[who] } : {} });

describe("tenant isolation", () => {
  beforeAll(async () => {
    await applyD1Migrations(t.DB, t.TEST_MIGRATIONS);
    const now = Date.now();
    const hash = await hashPassword(password);
    const run = (sql: string, ...v: unknown[]) => t.DB.prepare(sql).bind(...v).run();
    for (const org of ["alpha", "beta"]) {
      await run("INSERT INTO organization (id,name,slug,created_at) VALUES (?,?,?,?)", org, org, org, now);
      for (const role of ["admin", "member"]) {
        const id = `${org}-${role}`;
        const email = `${id}@traceveil.test`;
        await run("INSERT INTO user (id,name,email,email_verified,created_at,updated_at) VALUES (?,?,?,1,?,?)", id, id, email, now, now);
        await run("INSERT INTO account (id,account_id,provider_id,user_id,password,created_at,updated_at) VALUES (?,?,'credential',?,?,?,?)", id, id, id, hash, now, now);
        await run("INSERT INTO member (id,organization_id,user_id,role,created_at) VALUES (?,?,?,?,?)", id, org, id, role, now);
        const res = await SELF.fetch(`${base}/api/auth/sign-in/email`, {
          method: "POST",
          headers: { "content-type": "application/json", origin: base },
          body: JSON.stringify({ email, password }),
        });
        expect(res.status).toBe(200);
        cookies[id] = res.headers.get("set-cookie")!.split(";")[0];
      }
    }
  });

  it("requires a session", async () => {
    expect((await get("/api/orgs")).status).toBe(401);
    expect((await get("/api/orgs/alpha/members")).status).toBe(401);
  });

  it("lists only the caller's company", async () => {
    expect(await (await get("/api/orgs", "beta-member")).json()).toEqual([
      { id: "beta", name: "beta", role: "member" },
    ]);
  });

  it("lets an admin read only their own company", async () => {
    const own = await get("/api/orgs/alpha/members", "alpha-admin");
    expect(own.status).toBe(200);
    const rows = (await own.json()) as { email: string }[];
    expect(rows.map((r) => r.email).sort()).toEqual(["alpha-admin@traceveil.test", "alpha-member@traceveil.test"]);
    expect((await get("/api/orgs/beta/members", "alpha-admin")).status).toBe(404);
    expect((await get("/api/orgs/alpha/members", "beta-admin")).status).toBe(404);
  });

  it("denies employees the member list", async () => {
    expect((await get("/api/orgs/alpha/members", "alpha-member")).status).toBe(403);
    expect((await get("/api/orgs/beta/members", "alpha-member")).status).toBe(404);
  });
});
