# TRACEVEIL

An AI security assessment SaaS in early development.

## Status

| Area | State |
|---|---|
| Better Auth on Cloudflare Workers + D1, public signup disabled | Implemented in the feature branch; CI verification pending |
| Sign-in and sign-out | Auth UI/API scaffold present; browser click-through not yet verified |
| Tenant APIs | Read-only organization and member-list routes implemented; coverage is limited to these routes |
| Tenant isolation | Initial API tests cover session requirements, organization listing and admin/member list boundaries; full resource/document isolation is not implemented |
| Workspace screens | Premium visual preview; most workspace content remains static and is not connected to persistent data |
| Persistent workspace data, documents, RAG, controlled tool, audit history | Planned |
| Assessment engines (web, API, AI/agent, cloud, supply chain) | Planned |

Nothing is deployed. The current branch is an M1 implementation candidate, not a completed SaaS release.

## Local checks

Requires Node.js 26.13.x and npm 12.2.3. Run from the repository root:

    npm ci
    npm run check

The CI workflow runs dependency installation, type-checking, tests and production build. Check the GitHub Actions run for the exact commit before treating validation as passed.

## Origin

Code transferred from the `phase3-rebuild` branch (commit `daece38`) of `SkSahil-lab/llm-attack-defense-saas`.

## Local browser preview (Windows PowerShell)

1. Clone the repository and switch to the feature branch:

    git clone https://github.com/SkSahil-lab/traceveil.git
    cd traceveil
    git switch feat/auth-and-tenancy

2. Install dependencies from the repository root:

    npm ci

3. Copy the local Worker variables file:

    Copy-Item apps/web/.dev.vars.example apps/web/.dev.vars

4. Open `apps/web/.dev.vars` and replace `BETTER_AUTH_SECRET` with a random local-only secret of at least 32 characters. Keep `BETTER_AUTH_URL=http://localhost:5173`. Never commit this file.

5. Prepare the disposable local D1 database and demo accounts:

    cd apps/web
    npm run db:migrate:local
    $env:SEED_PASSWORD = "Choose-a-local-password-12-plus"
    npm run db:seed:local
    npm run dev

6. Open the local URL printed by Vite (normally `http://localhost:5173`). Sign-in fixtures are:
   - `alpha-admin@traceveil.test`
   - `alpha-member@traceveil.test`
   - `beta-admin@traceveil.test`
   - `beta-member@traceveil.test`

Use the password you assigned to `$env:SEED_PASSWORD`. This is disposable local test data only. Stop the dev server with Ctrl+C when finished.

## What the current preview can and cannot demonstrate

- It can provide an early browser look at the interface and a local sign-in/session experiment once the D1 setup succeeds.
- The organization/member endpoints are read-only and limited; this is not yet the complete tenant-isolation product.
- The workspace dashboard still contains preview-only content. Documents, RAG, controlled tools, audit history and assessment execution are not implemented.
- Do not enter real customer data, real API keys or production credentials.
- Do not run deployment commands. No remote D1 database, runner or public deployment has been created.
