import { createAuth } from "./auth";
import type { Env } from "./index";

const json = (body: unknown, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

/** Read-only tenant routes. Identity and role always come from the server session and D1. */
export async function handleTenant(request: Request, env: Env): Promise<Response> {
  const session = await createAuth(env).api.getSession({ headers: request.headers });
  if (!session) return json({ error: "Sign in required" }, 401);
  if (request.method !== "GET") return json({ error: "Not found" }, 404);

  const db = env.DB!;
  const path = new URL(request.url).pathname;

  if (path === "/api/orgs") {
    const { results } = await db
      .prepare(
        `SELECT o.id, o.name, m.role FROM member m
         JOIN organization o ON o.id = m.organization_id WHERE m.user_id = ?`,
      )
      .bind(session.user.id)
      .all();
    return json(results);
  }

  const match = path.match(/^\/api\/orgs\/([^/]+)\/members$/);
  if (!match) return json({ error: "Not found" }, 404);

  const membership = await db
    .prepare("SELECT role FROM member WHERE organization_id = ? AND user_id = ?")
    .bind(match[1], session.user.id)
    .first<{ role: string }>();
  // Same answer for "not yours" and "does not exist".
  if (!membership) return json({ error: "Not found" }, 404);
  if (membership.role !== "admin") return json({ error: "Forbidden" }, 403);

  const { results } = await db
    .prepare(
      `SELECT u.name, u.email, m.role FROM member m
       JOIN user u ON u.id = m.user_id WHERE m.organization_id = ?`,
    )
    .bind(match[1])
    .all();
  return json(results);
}
