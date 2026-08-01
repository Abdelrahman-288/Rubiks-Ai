"""Environment-driven settings. No secrets ever hardcoded here.

GROQ_API_KEY is intentionally not read/used until Stage 10 — don't wire
it up early, per the roadmap's stage gating.
"""

from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    environment: str = Field(default="development")
    cors_origins: list[str] = Field(
        default_factory=lambda: ["http://localhost:5173"]
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
