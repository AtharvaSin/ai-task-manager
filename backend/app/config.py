"""Application configuration using pydantic-settings."""

from functools import lru_cache
from typing import List

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
    )

    # Application
    app_name: str = "AI Task Manager"
    environment: str = "development"
    debug: bool = True
    secret_key: str = "change-this-secret-key-in-production"

    # JWT Authentication
    jwt_secret_key: str = "change-this-jwt-secret-key-in-production-make-it-very-long-and-random"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 30
    refresh_token_expire_days: int = 7

    # Database
    database_url: str = "postgresql+psycopg://taskuser:taskpass@localhost:5433/taskmanager"

    # Redis
    redis_url: str = "redis://localhost:6379/0"

    # Celery
    celery_broker_url: str = "redis://localhost:6379/0"
    celery_result_backend: str = "redis://localhost:6379/0"

    # AI Provider Configuration
    default_ai_provider: str = "openai"  # openai | gemini | claude

    # OpenAI Configuration
    openai_api_key: str = ""
    openai_model: str = "gpt-4o"

    # Google Gemini Configuration
    google_ai_api_key: str = ""
    gemini_model: str = "gemini-1.5-pro"

    # Claude/Anthropic Configuration
    anthropic_api_key: str = ""
    claude_model: str = "claude-3-sonnet-20240229"

    # AI Token Limits
    ai_max_tokens_summary: int = 200
    ai_max_tokens_analysis: int = 500
    ai_max_tokens_planning: int = 1000
    ai_rate_limit_per_hour: int = 100

    # Google OAuth2 Configuration
    google_client_id: str = ""
    google_client_secret: str = ""
    google_redirect_uri: str = "http://localhost:8000/api/v1/auth/google/callback"

    # Google Sync Settings
    google_sync_interval_minutes: int = 5
    google_sync_conflict_strategy: str = "newest_wins"  # newest_wins | local_wins | google_wins | manual

    # CORS
    cors_origins: str = "http://localhost:5173,http://localhost:3000"

    @property
    def cors_origins_list(self) -> List[str]:
        """Parse CORS origins string into a list."""
        return [origin.strip() for origin in self.cors_origins.split(",")]

    @property
    def is_development(self) -> bool:
        """Check if running in development mode."""
        return self.environment == "development"


@lru_cache
def get_settings() -> Settings:
    """Get cached settings instance."""
    return Settings()
