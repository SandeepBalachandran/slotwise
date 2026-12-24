# SlotWise: Product Brief

## Problem

Small organisers (community groups, training teams, meetup hosts, workshop instructors) run events with a fixed number of seats. Today they use a form plus a spreadsheet. That causes:

- **Overbooking**: two people take the last seat, and the organiser has to turn someone away.
- **Empty seats**: people cancel late and nobody knows who should get the seat.
- **No-shows**: people forget, and there's no reminder or record of attendance.
- **Manual work**: the organiser spends time chasing people by email.

## Who it is for

| Persona | Need |
|---|---|
| **Organiser** | Create an event, cap the seats, see who is coming, mark attendance. |
| **Attendee** | Find an event, book a seat or join the waitlist, cancel easily, get a reminder. |

## What SlotWise does

1. An organiser creates an event with a capacity and a cancellation cutoff.
2. Attendees book. When the event is full, they join a **waitlist** in order of arrival.
3. When a booked attendee cancels, the **first person on the waitlist is promoted automatically** and told.
4. Attendees get a **reminder** before the event.
5. The organiser **marks attendance** afterwards, which builds a no-show record.

## Out of scope for v1

- Payments and paid tickets
- Recurring events and multi-session series
- Seat maps (all seats are equal)
- Social login (email and password only)
- Native mobile apps (a responsive web app only)

## Success metrics

| Metric | Target | Why it matters |
|---|---|---|
| Overbookings | **0**, ever | The core promise. Tested under concurrent load. |
| Seat fill rate for full events | ≥ 95% of capacity at event start | Shows the waitlist actually refills seats. |
| Time from cancellation to promotion | < 1 minute | Promoted attendees need time to plan. |
| No-show rate | Tracked; reminders should reduce it | Shows the reminder feature is worth having. |

## Risks

| Risk | Mitigation |
|---|---|
| Race condition on the last seat | Atomic seat allocation in the database, plus a concurrency test in CI ([NFR-01](03-non-functional-requirements.md)). |
| Promoted attendee no longer wants the seat | v1: they can cancel like anyone else, which promotes the next person. Later: a claim window. |
| Reminder emails fail silently | Failures go into metrics with an alert ([NFR-07](03-non-functional-requirements.md)). |
