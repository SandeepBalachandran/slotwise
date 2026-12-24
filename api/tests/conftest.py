"""Test set-up: a real PostgreSQL database, migrated with Alembic, emptied before each test.

Tests never mock the database: the booking rules depend on PostgreSQL locking.
"""

import asyncio
import os
import uuid
from collections.abc import AsyncIterator, Awaitable, Callable, Iterator
from datetime import UTC, datetime, timedelta
from pathlib import Path

# Must be set before the app reads its settings. Tests always use TEST_DATABASE_URL,
# never DATABASE_URL, because they wipe the database they run against.
os.environ["DATABASE_URL"] = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql+asyncpg://slotwise:slotwise-local-only@localhost:5432/slotwise_test",
)
os.environ["JWT_SECRET"] = "test-only-secret-at-least-32-characters-long"

import asyncpg
import httpx
import pytest
from alembic import command
from alembic.config import Config
from sqlalchemy import text

from app.config import get_settings
from app.db import get_engine, get_sessionmaker
from app.main import app
from app.models import Event, User
from app.security import create_access_token

API_DIR = Path(__file__).resolve().parent.parent


async def _reset_database(url: str) -> None:
    """Create the test database if needed, then drop everything in it."""
    plain = url.replace("postgresql+asyncpg://", "postgresql://")
    base, db_name = plain.rsplit("/", 1)
    if not db_name.endswith("_test"):
        raise RuntimeError(f"Refusing to wipe {db_name!r}: test database names must end in _test")
    admin = await asyncpg.connect(f"{base}/postgres")
    try:
        exists = await admin.fetchval("SELECT 1 FROM pg_database WHERE datname = $1", db_name)
        if not exists:
            await admin.execute(f'CREATE DATABASE "{db_name}"')
    finally:
        await admin.close()

    conn = await asyncpg.connect(plain)
    try:
        await conn.execute("DROP SCHEMA public CASCADE; CREATE SCHEMA public;")
    finally:
        await conn.close()


@pytest.fixture(scope="session", autouse=True)
def migrated_database() -> Iterator[None]:
    """Run the real migrations once per test session (this also tests the migrations)."""
    url = get_settings().database_url
    asyncio.run(_reset_database(url))
    config = Config(str(API_DIR / "alembic.ini"))
    config.attributes["configure_logger"] = False
    command.upgrade(config, "head")
    yield


@pytest.fixture(autouse=True)
async def clean_tables() -> AsyncIterator[None]:
    async with get_engine().begin() as conn:
        await conn.execute(text("TRUNCATE bookings, events, users CASCADE"))
    yield


@pytest.fixture(scope="session", autouse=True)
async def dispose_engine() -> AsyncIterator[None]:
    yield
    await get_engine().dispose()


@pytest.fixture
async def client() -> AsyncIterator[httpx.AsyncClient]:
    transport = httpx.ASGITransport(app=app)
    async with httpx.AsyncClient(transport=transport, base_url="http://test") as c:
        yield c


MakeUsers = Callable[[int], Awaitable[list[User]]]
MakeEvent = Callable[..., Awaitable[Event]]


@pytest.fixture
def make_users() -> MakeUsers:
    async def _make(count: int) -> list[User]:
        users = [
            User(
                id=uuid.uuid4(),
                name=f"Attendee {i}",
                email=f"attendee{i}-{uuid.uuid4().hex[:8]}@example.test",
                password_hash="not-used-in-these-tests",
            )
            for i in range(count)
        ]
        async with get_sessionmaker()() as session:
            session.add_all(users)
            await session.commit()
        return users

    return _make


@pytest.fixture
def make_event(make_users: MakeUsers) -> MakeEvent:
    async def _make(
        *,
        capacity: int = 20,
        starts_in: timedelta = timedelta(days=3),
        cutoff_hours: int = 2,
    ) -> Event:
        [organiser] = await make_users(1)
        event = Event(
            id=uuid.uuid4(),
            organiser_id=organiser.id,
            title="Test event",
            starts_at=datetime.now(UTC) + starts_in,
            capacity=capacity,
            cancellation_cutoff_hours=cutoff_hours,
        )
        async with get_sessionmaker()() as session:
            session.add(event)
            await session.commit()
        return event

    return _make


def auth(user: User) -> dict[str, str]:
    return {"Authorization": f"Bearer {create_access_token(user.id)}"}
