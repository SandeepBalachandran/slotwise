from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Read from environment variables (or api/.env for local development)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql+asyncpg://slotwise:slotwise-local-only@localhost:5432/slotwise"
    jwt_secret: str = Field(min_length=32)
    jwt_ttl_minutes: int = 60 * 24
    cors_origins: list[str] = ["http://localhost:5173", "http://localhost:8080"]
    db_pool_size: int = 10
    db_max_overflow: int = 10


@lru_cache
def get_settings() -> Settings:
    return Settings()  # jwt_secret comes from the environment
