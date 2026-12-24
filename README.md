# SlotWise

Event and workshop booking with a fair, automatic waitlist. Seats never overbook, cancelled seats refill themselves, and attendees get reminders.

A Full-Cycle Engineer project covering Plan → Build → Ship → Run.

## Status

**Build phase.** The web app and the API contract are in place. The backend will be Python + FastAPI ([decision 0003](docs/decisions/0003-backend-stack.md)).

## Repository layout

| Folder | Contents |
|---|---|
| [`api-contract/`](api-contract/) | OpenAPI 3.1 contract that the backend must implement |
| [`web/`](web/) | React + TypeScript web app (Vite), with Dockerfile and nginx config |
| [`docs/`](docs/) | Product brief, user stories, NFRs, decision records |
| [`.github/workflows/`](.github/workflows/) | CI pipeline |

## Running locally

**Requirements:** Node.js 24 and Docker.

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

# Postgres and the production web image
cd ..
docker compose up --build   # web on http://localhost:8080, Postgres on 5432
```

Until the API exists, the web app shows a "Could not reach SlotWise" message with a retry button. That error state is intended behaviour.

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
| Build | Booking API (FastAPI), concurrency test (NFR-01), web booking flow | Next |
| Ship | CI (lint, test, scans) | ✅ |
| Ship | Deployment and rollback | After the API |
| Run | Dashboard, alerts, simulated incident write-up | Later |
