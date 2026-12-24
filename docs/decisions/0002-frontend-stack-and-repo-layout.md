# 0002: Frontend stack, contract-first API and repo layout

- **Date:** 2026-12-24
- **Status:** Accepted

## Context

The main stack (skill 1) is React with TypeScript. The backend stack (skill 3) is not chosen yet. Guidance on preferred stacks has been requested from L&D and the CoE. Work that doesn't depend on the backend should not wait for that answer.

## Decision

1. **Web app:** React 19 + TypeScript, built with Vite. Unit and component tests use Vitest and Testing Library. Linting uses oxlint.
2. **Contract-first API:** the API is specified in [`api-contract/openapi.yaml`](../../api-contract/openapi.yaml) before any backend code exists. Whichever backend is chosen must implement this contract. Errors use RFC 9457 Problem Details with a stable `code`, and the web app maps each code to the wording in the acceptance criteria.
3. **Database:** PostgreSQL. All three backend candidates (FastAPI, Spring Boot, .NET) work well with it, and its row-level locking is how BR-1 / NFR-01 (no overbooking) will be enforced.
4. **Layout:** one repository (monorepo):

   ```
   api-contract/   OpenAPI spec and lint config
   web/            React app, Dockerfile, nginx config
   api/            backend (added with decision 0003)
   docs/           brief, stories, NFRs, decisions, runbooks
   .github/        CI workflows
   ```

5. **Containers:** the web app ships as static files in an unprivileged nginx image. Local development uses Docker Compose (Postgres plus web for now).
6. **CI (GitHub Actions):** web lint, type check, tests, build and `npm audit`. OpenAPI lint. Secret scan (gitleaks). Docker image build plus vulnerability scan (Trivy).

## Alternatives considered

- **Angular:** also a strong stack for the user, but React is more recent in their experience.
- **Next.js:** server rendering isn't needed for a booking app, and it would blur the line between the frontend and the separately owned API.
- **Writing the API first and deriving the contract from code:** this would tie the contract to the backend choice and block frontend work.

## Consequences

- `web/src/api/types.ts` is hand-kept in step with the contract. Generating types from the OpenAPI spec can replace this later.
- The CI workflow has placeholders for the `api` and `deploy` jobs, added with decision 0003.
