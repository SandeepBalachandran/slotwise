# SlotWise: User Stories and Acceptance Criteria

Format: each story has acceptance criteria written as Given / When / Then. IDs (US-xx, AC-xx.y) are referenced from tests and commits.

## Business rules

| ID | Rule |
|---|---|
| BR-1 | An event's confirmed bookings can never exceed its capacity. |
| BR-2 | A person can hold at most one booking **or** one waitlist place per event, not both and not two. |
| BR-3 | The waitlist is first come, first served, ordered by the time the person joined. |
| BR-4 | When a confirmed booking is cancelled, the first person on the waitlist is promoted to confirmed. |
| BR-5 | Attendees cannot cancel after the event's cancellation cutoff (default: 2 hours before start). |
| BR-6 | Nobody can book or join the waitlist after the event has started. |
| BR-7 | An organiser may raise capacity at any time, and the waitlist is promoted to fill the new seats. An organiser may not lower capacity below the current confirmed count. |

---

## US-01: Organiser creates an event

*As an organiser, I want to create an event with a fixed number of seats, so that I control how many people attend.*

**AC-01.1: Valid event is created**
- **Given** I am signed in as an organiser
- **When** I create an event with a title, a start time in the future, a capacity of 20 and a cutoff of 2 hours
- **Then** the event is published with 20 seats available and an empty waitlist

**AC-01.2: Start time in the past is rejected**
- **Given** I am signed in as an organiser
- **When** I create an event whose start time is in the past
- **Then** the event is not created and I see "Start time must be in the future"

**AC-01.3: Capacity must be at least 1**
- **Given** I am signed in as an organiser
- **When** I create an event with capacity 0
- **Then** the event is not created and I see "Capacity must be at least 1"

---

## US-02: Attendee books a seat

*As an attendee, I want to book a seat at an event, so that I know I have a place.*

**AC-02.1: Booking when seats are free**
- **Given** an event with capacity 20 and 5 confirmed bookings
- **When** I book a seat
- **Then** my booking is confirmed, the event shows 6 of 20 booked, and I receive a confirmation email

**AC-02.2: No duplicate bookings (BR-2)**
- **Given** I already have a confirmed booking for the event
- **When** I try to book again
- **Then** no new booking is created and I see "You are already booked for this event"

**AC-02.3: Booking closed after start (BR-6)**
- **Given** the event started 10 minutes ago
- **When** I try to book
- **Then** no booking is created and I see "This event has already started"

**AC-02.4: Last seat under contention (BR-1)**
- **Given** an event with capacity 20 and 19 confirmed bookings
- **When** two attendees book at the same moment
- **Then** exactly one gets a confirmed booking, the other is placed first on the waitlist, and the confirmed count is 20

---

## US-03: Attendee joins the waitlist

*As an attendee, I want to join a waitlist when an event is full, so that I can still get a seat if one frees up.*

**AC-03.1: Full event puts me on the waitlist**
- **Given** an event with capacity 20 and 20 confirmed bookings and 3 people on the waitlist
- **When** I book
- **Then** I am added to the waitlist at position 4 and I see "You are #4 on the waitlist"

**AC-03.2: I can see my position**
- **Given** I am at position 4 on the waitlist
- **When** the person at position 1 leaves the waitlist
- **Then** my position shows as 3

---

## US-04: Attendee cancels and the waitlist is promoted

*As an attendee, I want to cancel a booking I can't use, so that someone else can have the seat.*

**AC-04.1: Cancellation promotes the first waitlisted person (BR-4)**
- **Given** an event with capacity 20, 20 confirmed bookings, and Asha first on the waitlist
- **When** a confirmed attendee cancels before the cutoff
- **Then** the cancelled booking is marked cancelled, Asha's booking becomes confirmed, Asha receives a "You've got a seat" email within 1 minute, and the confirmed count stays at 20

**AC-04.2: Cancellation with an empty waitlist frees a seat**
- **Given** an event with capacity 20, 20 confirmed bookings and an empty waitlist
- **When** a confirmed attendee cancels before the cutoff
- **Then** the event shows 19 of 20 booked and the next person to book gets a confirmed seat

**AC-04.3: Cancellation blocked after the cutoff (BR-5)**
- **Given** the event's cutoff passed 30 minutes ago
- **When** I try to cancel my confirmed booking
- **Then** my booking stays confirmed and I see "Cancellations closed 2 hours before the start. Please contact the organiser."

**AC-04.4: Leaving the waitlist**
- **Given** I am on the waitlist
- **When** I leave the waitlist
- **Then** I am removed, everyone behind me moves up one place, and no seat changes

---

## US-05: Organiser changes capacity

*As an organiser, I want to change an event's capacity, so that I can react to a bigger or smaller room.*

**AC-05.1: Raising capacity promotes the waitlist (BR-7)**
- **Given** an event with capacity 20, 20 confirmed bookings and 5 people on the waitlist
- **When** I raise the capacity to 23
- **Then** the first 3 waitlisted people are confirmed and notified, and 2 remain on the waitlist

**AC-05.2: Capacity cannot drop below confirmed bookings (BR-7)**
- **Given** an event with 18 confirmed bookings
- **When** I set the capacity to 15
- **Then** the change is rejected and I see "18 people are already booked. Capacity can't go below 18."

---

## US-06: Attendee gets a reminder

*As an attendee, I want a reminder before the event, so that I don't forget.*

**AC-06.1: Reminder 24 hours before**
- **Given** I have a confirmed booking for an event starting in 24 hours
- **When** the reminder job runs
- **Then** I receive one reminder email with the event title, time and a cancel link

**AC-06.2: No reminder for cancelled or waitlisted people**
- **Given** I cancelled my booking, or I am still on the waitlist
- **When** the reminder job runs
- **Then** I receive no reminder

**AC-06.3: No duplicate reminders**
- **Given** the reminder job has already sent me a reminder for this event
- **When** the job runs again (for example after a restart)
- **Then** I do not receive a second reminder

---

## US-07: Organiser marks attendance

*As an organiser, I want to mark who attended, so that I can see the no-show rate.*

**AC-07.1: Marking attendance**
- **Given** an event that has started, with 20 confirmed bookings
- **When** I mark 17 as attended and 3 as no-show
- **Then** the event shows a no-show rate of 15%

**AC-07.2: Attendance only after start**
- **Given** an event that has not started yet
- **When** I try to mark attendance
- **Then** I see "Attendance can be marked once the event has started"
