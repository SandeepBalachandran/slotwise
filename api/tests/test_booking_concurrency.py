"""NFR-01 / BR-1 / BR-2: seat allocation is correct under concurrent requests.

These tests fire many booking requests at the same moment against a real PostgreSQL
database. They were written before the booking endpoint existed (test first), so they
are marked xfail until US-02 is implemented. `xfail_strict` is on: as soon as the
endpoint makes them pass, pytest reports XPASS as a failure, which forces the marker
to be removed.
"""

import asyncio
from collections import Counter

import httpx
import pytest
from sqlalchemy import func, select

from app.db import get_sessionmaker
from app.models import Booking, BookingStatus
from tests.conftest import MakeEvent, MakeUsers, auth

pending_us02 = pytest.mark.xfail(reason="Booking endpoint not implemented yet (US-02)")


async def _confirmed_count(event_id: object) -> int:
    async with get_sessionmaker()() as session:
        result = await session.execute(
            select(func.count())
            .select_from(Booking)
            .where(Booking.event_id == event_id, Booking.status == BookingStatus.CONFIRMED)
        )
        return int(result.scalar_one())


@pending_us02
async def test_100_simultaneous_bookings_for_10_seats_never_overbook(
    client: httpx.AsyncClient, make_users: MakeUsers, make_event: MakeEvent
) -> None:
    """NFR-01: exactly 10 confirmed, exactly 90 waitlisted, never more than capacity."""
    event = await make_event(capacity=10)
    attendees = await make_users(100)

    responses = await asyncio.gather(
        *(client.post(f"/events/{event.id}/bookings", headers=auth(a)) for a in attendees)
    )

    assert [r.status_code for r in responses] == [201] * 100
    bodies = [r.json() for r in responses]
    statuses = Counter(b["status"] for b in bodies)
    assert statuses == {"confirmed": 10, "waitlisted": 90}

    # The database agrees with the responses
    assert await _confirmed_count(event.id) == 10

    # BR-3: waitlist positions are 1..90 with no gaps or duplicates
    positions = sorted(b["waitlist_position"] for b in bodies if b["status"] == "waitlisted")
    assert positions == list(range(1, 91))


@pending_us02
async def test_last_seat_race_gives_the_seat_to_exactly_one_person(
    client: httpx.AsyncClient, make_users: MakeUsers, make_event: MakeEvent
) -> None:
    """AC-02.4: two attendees book the last seat at the same moment."""
    event = await make_event(capacity=20)
    already_booked = await make_users(19)
    for person in already_booked:
        response = await client.post(f"/events/{event.id}/bookings", headers=auth(person))
        assert response.json()["status"] == "confirmed"
    first, second = await make_users(2)

    a, b = await asyncio.gather(
        client.post(f"/events/{event.id}/bookings", headers=auth(first)),
        client.post(f"/events/{event.id}/bookings", headers=auth(second)),
    )

    assert sorted([a.json()["status"], b.json()["status"]]) == ["confirmed", "waitlisted"]
    loser = a.json() if a.json()["status"] == "waitlisted" else b.json()
    assert loser["waitlist_position"] == 1
    assert await _confirmed_count(event.id) == 20


@pending_us02
async def test_same_person_booking_20_times_at_once_gets_one_booking(
    client: httpx.AsyncClient, make_users: MakeUsers, make_event: MakeEvent
) -> None:
    """BR-2 / AC-02.2 under concurrency: one success, the rest ALREADY_BOOKED."""
    event = await make_event(capacity=10)
    [attendee] = await make_users(1)

    responses = await asyncio.gather(
        *(client.post(f"/events/{event.id}/bookings", headers=auth(attendee)) for _ in range(20))
    )

    codes = Counter(r.status_code for r in responses)
    assert codes == {201: 1, 409: 19}
    assert {r.json()["code"] for r in responses if r.status_code == 409} == {"ALREADY_BOOKED"}
    assert await _confirmed_count(event.id) == 1
