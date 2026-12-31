# TRACEVEIL

**Enterprise application and AI security assessment platform — in development.**

TRACEVEIL is being designed to help security teams assess authorized applications across web, API, AI/agent, cloud/infrastructure and software supply-chain domains. Its core product model combines Red Team attack assessment with Blue Team defensive-control validation, evidence-backed findings, remediation guidance and retesting.

> **Production status:** TRACEVEIL is not currently production-ready and is not available for customer security assessments. This repository contains an early authentication and tenant-workspace foundation. Assessment execution, durable evidence workflows and several enterprise security controls remain under development.

## Product capabilities and target scope

| Domain | Planned assessment scope |
|---|---|
| Web | OWASP Top 10, ASVS and WSTG-aligned application security |
| API | OWASP API Security Top 10, object/function authorization and API abuse |
| AI / agent | OWASP GenAI risks, prompt injection, RAG, tools, MCP and agent security |
| Cloud / infrastructure | IAM, storage exposure, network, secrets, workloads and deployment configuration |
| Supply chain / DevSecOps | Dependencies, provenance, secrets, CI/CD permissions, build integrity, containers and SBOM |

For every supported test, the intended product must separately validate attack outcome, defensive-control outcome, legitimate positive controls and detection outcome. Findings must be supported by backend evidence, carry distinct severity/confidence/evidence assessments and include remediation retest criteria. Model refusals or HTTP status codes alone are not proof that a vulnerability was prevented.

## Architecture and repository boundaries

TRACEVEIL separates the customer-facing SaaS control plane from assessment execution.

- **This repository:** customer-facing portal, identity, organizations, tenant authorization, projects, asset/scope management, job orchestration, findings, reporting and audit workflows.
- **[Phase 3 assessment repository](https://github.com/SkSahil-lab/llm-attack-defense-saas):** assessment-core contracts, synthetic target, isolated runner prototype and assessment-engine specifications.
- **Execution boundary:** scanners and untrusted assessment workloads must run in isolated execution infrastructure, not in ordinary web request handlers.
- **Integration boundary:** the SaaS and runner will communicate through authenticated, signed, versioned job and evidence contracts. The product must not trust client-provided tenant IDs, roles, target scope or assessment outcomes.

The historical `apps/web/` copy in the Phase 3 repository is not authoritative. The active product work belongs here. Do not overwrite this repository with the historical scaffold.

## Current implementation status

The `feat/auth-and-tenancy` branch is an M1 implementation candidate, not a completed SaaS release.

| Area | Current status |
|---|---|
| Better Auth on Cloudflare Workers + D1; public signup disabled | Implemented in the feature branch; deployment and production configuration not verified |
| Sign-in/sign-out UI and API | Scaffold present; complete browser lifecycle not verified |
| Organization and member-list APIs | Read-only routes present; limited coverage |
| Tenant authorization | Initial session and organization/member boundary tests; complete resource-level isolation not implemented |
| Owner/admin/member authorization | Requires owner-role correction and expanded role tests |
| Multi-organization session selection | Incomplete |
| Workspace screens | Visual preview exists; much of the content remains static |
| Projects, assets, engagement scopes and approvals | Not complete |
| Durable findings and evidence | Not implemented |
| RAG, private documents and controlled tools | Not implemented |
| Audit history and tamper-evident event records | Not implemented |
| Five-domain assessment execution and runner integration | Not implemented |
| Production operations, monitoring, backup/restore and incident response | Not complete |

The product branch is six commits ahead of `main` in the recorded comparison. No deployment has been performed. Confirm the exact commit and GitHub Actions result before treating any check as passed.

## Enterprise security requirements

These are mandatory product and release requirements, not claims of current implementation.

### Identity and tenant isolation
- Enforce server-side authorization for every tenant-owned resource, operation, export and evidence object.
- Define and test owner, admin and member permissions; deny by default.
- Validate cross-tenant isolation with negative tests for every resource class and API route.
- Support safe multi-organization membership and explicit active-organization selection.
- Secure sessions, cookies, CSRF/origin handling, account recovery, rate limiting and abuse prevention.
- Never accept client-supplied tenant, role, ownership or privilege flags as authorization evidence.

### Engagement and assessment governance
- Require documented authorization and approved scope before any non-synthetic assessment.
- Bind each job to approved targets, methods, time windows, budgets and stop conditions.
- Enforce scope and limits in the backend and runner, with signed short-lived job envelopes and replay protection.
- Provide cancellation, kill switches, job lifecycle audit records and operator accountability.
- Prevent unrestricted outbound network access, arbitrary code execution and access to private/link-local/cloud metadata destinations.

### Evidence and data protection
- Validate and quarantine incoming evidence; enforce size/type limits and redact secrets and personal data before durable storage.
- Use tenant-scoped access, encryption in transit and at rest, cryptographic digests and tamper-evident audit linkage.
- Define data classification, retention, deletion, export, backup and recovery policies.
- Enforce document ACLs before retrieval or RAG context assembly.
- Keep customer credentials out of logs, prompts, reports and evidence artifacts; use scoped short-lived credentials through a broker.

### Reliability and operations
- Establish service-level objectives, health monitoring, alerting, incident response and operational ownership.
- Test backup restoration, disaster recovery, migration rollback and failure handling.
- Use idempotent job orchestration, atomic budget accounting, bounded retries and explicit terminal states.
- Maintain dependency/SBOM review, secure CI/CD, protected secrets and release provenance.
- Complete independent security testing and documented release acceptance before production use.

## Development and release gates

1. Correct authentication and tenant authorization, including owner/admin/member behavior and multi-organization handling.
2. Establish secure project, asset and engagement-scope workflows with enforceable rules of engagement.
3. Define and implement job orchestration and the signed control-plane/runner contract.
4. Complete runner isolation, egress restrictions, credential brokering, budgets and cancellation.
5. Implement durable evidence, redaction, tenant-scoped retrieval and tamper-evident audit history.
6. Integrate the validated Phase 3 assessment core and its independent attack, defense, positive-control and detection assertions.
7. Add domain-specific assessment coverage and versioned engine adapters.
8. Complete reporting, remediation, retesting and cross-domain evidence correlation.
9. Pass product security, privacy, operational resilience and independent release-readiness reviews.

A roadmap item is not complete because it appears in documentation. Each gate requires implementation evidence, automated tests and review.

## Technology and hosting direction

The current foundation uses React, TypeScript, Vite, Cloudflare Workers, D1 and Better Auth. Cloudflare is the preferred candidate for suitable control-plane services, subject to current account limits, security review and cost/architecture validation. It is not assumed to be the execution environment for heavy or untrusted scanners.

No paid resources, public deployment, production data migration or production changes should occur without explicit approval.

## Local development

Requires Node.js 26.13.x and npm 12.2.3. From the repository root:

```powershell
npm ci
npm run check
```

For the local browser preview on Windows PowerShell:

1. Clone and switch to the feature branch:

   ```powershell
   git clone https://github.com/SkSahil-lab/traceveil.git
   cd traceveil
   git switch feat/auth-and-tenancy
   npm ci
   ```

2. Configure local Worker variables:

   ```powershell
   Copy-Item apps/web/.dev.vars.example apps/web/.dev.vars
   ```

   Set a unique local-only `BETTER_AUTH_SECRET` of at least 32 characters and keep the file untracked. Do not use production secrets.

3. Prepare the disposable local D1 database and demo accounts:

   ```powershell
   cd apps/web
   npm run db:migrate:local
   $env:SEED_PASSWORD = "Choose-a-local-password-12-plus"
   npm run db:seed:local
   npm run dev
   ```

4. Open the local URL printed by Vite (normally `http://localhost:5173`). Use only disposable test accounts and data. Stop the server with Ctrl+C.

Run `npm run check` from the repository root and inspect the CI run for the exact commit before reporting validation as passed.

## Safety notice

Do not enter real customer data, production credentials or API keys into this early preview. Do not point it at third-party or production systems. No remote D1 database, production runner or public deployment is established by this repository state.

**Last reviewed:** 2026-12-31. Branch: `feat/auth-and-tenancy`. Status: early product foundation; not production-ready.
