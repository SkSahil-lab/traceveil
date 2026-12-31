# TRACEVEIL

An AI security assessment SaaS in early development.

## Status

| Area | State |
|---|---|
| Better Auth on Cloudflare Workers + D1, public signup disabled | Implemented, tested locally |
| Sign-in and sign-out | Implemented; API flow checked locally, not clicked through in a browser |
| Workspace screens | Preview only, static content |
| Tenant isolation (company and member lists, admin/employee roles) | Implemented, tested locally |
| Persistent workspace data, documents, RAG, controlled tool, audit history | Planned |
| Assessment engines (web, API, AI/agent, cloud, supply chain) | Planned |

Nothing is deployed.

## Local checks

Requires Node 26.13 or later (below 27) and npm 12.

    npm install
    npm run check

Install with `npm ci` for reproducible installs.

## Origin

Code transferred from the `phase3-rebuild` branch (commit daece38) of `SkSahil-lab/llm-attack-defense-saas`.

## Local sign-in

From `apps/web`: copy `.dev.vars.example` to `.dev.vars` and set a random secret, then

    npm run db:migrate:local
    SEED_PASSWORD="choose-12+-characters" npm run db:seed:local
    npm run dev

Sign in as `alpha-admin@traceveil.test`, `alpha-member@…`, `beta-admin@…` or `beta-member@…`.
