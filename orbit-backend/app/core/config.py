"""Application configuration from environment variables."""
from pydantic_settings import BaseSettings
from typing import List

class Settings(BaseSettings):
    APP_NAME: str = "ORBIT"
    DEBUG: bool = True
    DATABASE_URL: str = "postgresql+psycopg2://orbit:orbit@localhost:5432/orbit"
    SECRET_KEY: str = "dev-secret-change-me"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7
    AI_PROVIDER: str = "mock"  # mock | openai | anthropic
    OPENAI_API_KEY: str | None = None
    ANTHROPIC_API_KEY: str | None = None
    CORS_ORIGINS: List[str] = ["http://localhost:5173", "http://127.0.0.1:5173"]
    UPLOAD_DIR: str = "uploads"
    MAX_FILE_SIZE_MB: int = 25

    class Config:
        env_file = ".env"

settings = Settings()