# SlotWise

Event and workshop booking with a fair, automatic waitlist. Seats never overbook, cancelled seats refill themselves, and attendees get reminders.

A Full-Cycle Engineer project covering Plan → Build → Ship → Run.

## Status

**Build phase.** The web app, the API contract and the API foundation (Python + FastAPI, [decision 0003](docs/decisions/0003-backend-stack.md)) are in place. The concurrency tests for booking (NFR-01) are written and wait for the booking endpoint.

## Repository layout

| Folder | Contents |
|---|---|
| [`api-contract/`](api-contract/) | OpenAPI 3.1 contract that the backend must implement |
| [`api/`](api/) | Python + FastAPI booking API, Alembic migrations, pytest suite |
| [`web/`](web/) | React + TypeScript web app (Vite), with Dockerfile and nginx config |
| [`docs/`](docs/) | Product brief, user stories, NFRs, decision records |
| [`.github/workflows/`](.github/workflows/) | CI pipeline |

## Running locally

**Requirements:** Node.js 24, [uv](https://docs.astral.sh/uv/) and Docker.

```bash
# Everything: web on :8080, API on :8000 (docs at /docs), Postgres on :5432
docker compose up --build
```

### API

```bash
docker compose up -d db      # Postgres for the API and its tests
cd api
uv sync
uv run pytest                # runs migrations, then all tests against real Postgres
uv run ruff check . && uv run ruff format --check . && uv run mypy
cp .env.example .env         # set JWT_SECRET, then:
uv run alembic upgrade head
uv run uvicorn app.main:app --reload   # http://localhost:8000/docs
```

### Web

```bash
# Web app with hot reload
cd web
npm install
npm run dev          # http://localhost:5173

# Checks (the same ones CI runs)
npm run lint
npm run typecheck
npm test
npm run build
```

## Documents

| Document | What it covers |
|---|---|
| [Product brief](docs/01-product-brief.md) | Problem, personas, scope, success metrics, risks |
| [User stories and acceptance criteria](docs/02-user-stories-and-acceptance-criteria.md) | Business rules BR-1 to BR-7, stories US-01 to US-07 in Given/When/Then |
| [Non-functional requirements](docs/03-non-functional-requirements.md) | NFR-01 to NFR-11, each with how it is verified |
| [Decisions](docs/decisions/) | Why things are the way they are |
| [Incidents](docs/incidents/) | Incident reports: what happened, the cause, the fix |

## Roadmap

| Phase | Output | Status |
|---|---|---|
| Plan | Brief, stories, acceptance criteria, NFRs | ✅ |
| Build | API contract, web app shell | ✅ |
| Build | API foundation: schema, migrations, errors, auth tokens, `/health` | ✅ |
| Build | Concurrency tests (NFR-01), written first | ✅ (expected to fail until booking exists) |
| Build | Events and booking (US-01 to US-03), cancellation and waitlist (US-04) | Next |
| Ship | CI (lint, test, scans) | ✅ |
| Ship | Deployment and rollback | After the API |
| Run | Dashboard, alerts, simulated incident write-up | Later |
