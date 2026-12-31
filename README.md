# TRACEVEIL

An AI security assessment SaaS in early development.

## Status

| Area | State |
|---|---|
| Better Auth on Cloudflare Workers + D1, public signup disabled | Implemented, tested locally |
| Web interface | Preview only; sign-in form is not wired |
| Tenant authorization, roles, documents, RAG, controlled tool, audit history | Planned |
| Assessment engines (web, API, AI/agent, cloud, supply chain) | Planned |

Nothing is deployed.

## Local checks

Requires Node 26.13 or later (below 27) and npm 12.

    npm install
    npm run check

No lockfile is committed yet, so installs are not yet reproducible.

## Origin

Code transferred from the `phase3-rebuild` branch (commit daece38) of `SkSahil-lab/llm-attack-defense-saas`.
