# 0001: Project scope and purpose

- **Date:** 2026-12-24
- **Status:** Accepted

## Context

SlotWise is a learning and proof-of-work project for the Full-Cycle Engineer skill map. It has to show Plan, Build, Ship and Run on code that belongs to nobody else.

## Decision

- Build a **new, standalone** event booking service with a waitlist. No code, data or design is taken from any employer, client or other existing project.
- v1 scope is set by the [product brief](../01-product-brief.md). Payments, recurring events, seat maps and native apps are out of scope.
- The **web frontend** uses the main stack. The **booking API** and reminder worker use the second stack, built with AI assistance and reviewed by hand. (Updated by [0002](0002-frontend-stack-and-repo-layout.md): the main stack is a frontend stack.)
- Each significant decision gets a record in this folder.

## Consequences

- The domain has to be explainable to any reviewer without context, so the business rules ([BR-1 to BR-7](../02-user-stories-and-acceptance-criteria.md)) are kept short and explicit.
- The frontend stack is recorded in [0002](0002-frontend-stack-and-repo-layout.md). The backend stack will be 0003.
