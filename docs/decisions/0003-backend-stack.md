# 0003: Backend stack: Python + FastAPI

- **Date:** 2026-12-24
- **Status:** Accepted

## Context

The booking API and reminder worker are the second-stack part of the project (skill 3). L&D was asked whether the organisation prefers a particular backend stack. Their answer: there is no preferred stack. The expectation is to be strong in one stack and able to work across a second or several stacks with AI tools.

So the choice should be the one that best shows a **frontend engineer** owning a backend service end to end, with AI help and proper verification.

## Decision

- **Language and framework:** Python 3.13 + FastAPI
- **Database access:** SQLAlchemy 2 with Alembic migrations, on PostgreSQL ([0002](0002-frontend-stack-and-repo-layout.md))
- **Validation:** Pydantic models that follow [`api-contract/openapi.yaml`](../../api-contract/openapi.yaml)
- **Tests:** pytest, run against a real Postgres in CI, including the concurrency test for NFR-01
- **Tooling:** uv for dependencies, ruff for linting and formatting, mypy for type checking

## Alternatives considered

| Option | Why not chosen |
|---|---|
| **Node.js (NestJS / Fastify)** | Same language as the main stack (TypeScript), so it shows less range. |
| **Java (Spring Boot)** | Fine for enterprise work, but heavier to set up and slower to iterate on at 5 hours a week. |
| **.NET** | Similar to Java. No organisational reason to prefer it, per L&D. |

## Why FastAPI

1. **A genuinely different language and ecosystem** from React/TypeScript, which is what skill 3 asks for.
2. **Python is used most for AI and LLM integration**, which is the core of Forward Deployed Engineer work, named in the FCE announcement as a career path.
3. **Pydantic and OpenAPI fit contract-first work:** responses can be checked against the existing contract.
4. **It's small:** the hard parts (atomic seat allocation, waitlist promotion) stay visible instead of being hidden by framework code.

## Consequences

- The concurrency guarantee (BR-1) will rely on PostgreSQL row locking (`SELECT … FOR UPDATE` on the event row) inside one transaction per booking or cancellation. This is proven by an automated test that sends many booking requests at the same time.
- Every AI-generated backend change is reviewed against the acceptance criteria before it is committed. Notable catches are logged for skill 2.
- CI gains an `api` job (lint, type check, tests against a Postgres service). The deploy job comes after it.
