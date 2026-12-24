# SlotWise: Non-Functional Requirements

Each requirement says how it will be checked, so it can be proven rather than claimed.

| ID | Area | Requirement | How it is verified |
|---|---|---|---|
| NFR-01 | Correctness under concurrency | 100 simultaneous booking requests for an event with 10 free seats give exactly 10 confirmed bookings and 90 waitlist places. Never more than capacity. | Automated concurrency test that runs in CI on every push |
| NFR-02 | Performance | Booking API p95 latency under 300 ms at 50 requests/second | Load test (k6) before each release, with the results saved in the repo |
| NFR-03 | Availability | 99.5% monthly uptime target for the API | Uptime check plus a dashboard panel |
| NFR-04 | Notification timeliness | Promotion email sent within 1 minute of the cancellation | Metric: time from cancellation to email sent, with an alert if p95 > 60 s |
| NFR-05 | Security | Passwords hashed (argon2 or bcrypt). Sign-in attempts rate-limited. Organisers can only edit their own events. No secrets in the repo. | Dependency and image scans and secret scanning in CI. Authorisation tests per endpoint. |
| NFR-06 | Privacy | Store only name and email. Attendees can delete their account and data. Other attendees' emails are never shown to attendees. | API tests. A data-handling section in the README. |
| NFR-07 | Observability | Structured JSON logs with a request id. Metrics for request rate, errors, latency, bookings, promotions and email failures. | Dashboard with an alert on error rate > 2% or any email failure burst |
| NFR-08 | Deployability | Every merge to `master` that passes tests deploys automatically. Rollback to the previous version takes under 5 minutes. | CI/CD pipeline. Rollback rehearsed once and written up. |
| NFR-09 | Recoverability | Database backed up daily, and a restore tested once | Restore drill written up in `docs/runbooks/` |
| NFR-10 | Accessibility | Web UI meets WCAG 2.1 AA for booking and cancelling | Automated accessibility check (axe) in end-to-end tests |
| NFR-11 | Cost | Runs on free tiers, or under a small monthly amount | Hosting choice recorded in a decision record |
